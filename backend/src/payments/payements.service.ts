import {
  Injectable,
  BadRequestException,
  NotFoundException,
  BadGatewayException,
  InternalServerErrorException,
} from '@nestjs/common';

import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import {
  Payment,
  PaymentStatus,
  PaymentMethod,
} from './payement.entity';

import {
  Company,
  CompanyStatus,
  KycStatus,
  SubscriptionStatus,
} from '../companies/company.entity';

import { CreatePaymentDto } from './dto/create-payment.dto';

// Tarif mensuel de l'abonnement NexaERP.
const SUBSCRIPTION_PRICE = 15000;

// Durée de l'abonnement : 30 jours.
const SUBSCRIPTION_DURATION_DAYS = 30;

// URL de l'API NabooPay.
const NABOOPAY_API_URL =
  'https://api.naboopay.com/api/v2/transactions';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment, 'central')
    private readonly paymentRepository: Repository<Payment>,

    private readonly configService: ConfigService,
  ) {}

  // Création d'un paiement réel avec NabooPay.
  async createPayment(
    entrepriseId: string,
    dto: CreatePaymentDto,
  ): Promise<Payment> {
    if (!entrepriseId) {
      throw new BadRequestException(
        'Entreprise non identifiée.',
      );
    }

    const apiKey = this.configService.get<string>(
      'NABOOPAY_API_KEY',
    );

    const successUrl = this.configService.get<string>(
      'NABOOPAY_SUCCESS_URL',
    );

    const errorUrl = this.configService.get<string>(
      'NABOOPAY_ERROR_URL',
    );

    if (!apiKey || !successUrl || !errorUrl) {
      throw new InternalServerErrorException(
        'La configuration NabooPay est incomplète.',
      );
    }

    // Vérification de l'entreprise et création du paiement.
    const payment = await this.paymentRepository.manager.transaction(
      async (manager) => {
        const companyRepository = manager.getRepository(Company);
        const paymentRepository = manager.getRepository(Payment);

        const entreprise = await companyRepository.findOne({
          where: { id: entrepriseId },
          lock: { mode: 'pessimistic_write' },
        });

        if (!entreprise) {
          throw new NotFoundException(
            'Entreprise introuvable.',
          );
        }

        // Vérification du statut administratif.
        if (
          entreprise.status !== CompanyStatus.ACTIVE ||
          !entreprise.isActive
        ) {
          throw new BadRequestException(
            'Votre entreprise doit être administrativement active.',
          );
        }

        // Vérification du KYC.
        if (entreprise.kycStatus !== KycStatus.APPROVED) {
          throw new BadRequestException(
            'Votre dossier KYC doit être approuvé avant de demander un paiement.',
          );
        }

        const maintenant = new Date();

        // Vérification de la période d'essai.
        if (
          entreprise.subscriptionStatus === SubscriptionStatus.TRIAL &&
          entreprise.trialEndsAt &&
          entreprise.trialEndsAt > maintenant
        ) {
          throw new BadRequestException(
            'Votre période d’essai est encore active.',
          );
        }

        // Vérification de l'abonnement existant.
        if (
          entreprise.subscriptionStatus === SubscriptionStatus.ACTIVE &&
          entreprise.subscriptionEndsAt &&
          entreprise.subscriptionEndsAt > maintenant
        ) {
          throw new BadRequestException(
            'Votre abonnement est déjà actif.',
          );
        }

        // Empêche plusieurs paiements simultanés.
        const paiementEnAttente = await paymentRepository.findOne({
          where: {
            entrepriseId,
            status: PaymentStatus.PENDING,
          },
        });

        if (paiementEnAttente) {
          throw new BadRequestException(
            'Une demande de paiement est déjà en attente.',
          );
        }

        // Création de la référence interne NexaERP.
        const nouveauPaiement = paymentRepository.create({
          entrepriseId,
          orderId: `NEXA-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          paymentMethod: dto.paymentMethod,
          provider: 'NABOOPAY',
          amount: SUBSCRIPTION_PRICE,
          currency: 'XOF',
          status: PaymentStatus.PENDING,
          checkoutUrl: null,
          paymentReference: null,
          providerTransactionId: null,
          paidAt: null,
        });

        return paymentRepository.save(nouveauPaiement);
      },
    );

    try {
      // Conversion du moyen de paiement au format NabooPay.
      const methodePaiement =
        dto.paymentMethod === PaymentMethod.WAVE
          ? 'wave'
          : dto.paymentMethod === PaymentMethod.ORANGE_MONEY
            ? 'orange_money'
            : null;

      if (!methodePaiement) {
        throw new BadRequestException(
          'Ce moyen de paiement n’est pas encore pris en charge.',
        );
      }

      // Préparation de la requête NabooPay.
      const payload = {
        method_of_payment: [methodePaiement],

        products: [
          {
            name: 'Abonnement NexaERP - 30 jours',
            price: SUBSCRIPTION_PRICE,
            quantity: 1,
            description: 'Abonnement mensuel NexaERP.',
          },
        ],

        fees_customer_side: false,
        is_escrow: false,
        is_merchant: false,

        success_url: successUrl,
        error_url: errorUrl,
      };

      // Appel de l'API NabooPay.
      const response = await fetch(NABOOPAY_API_URL, {
        method: 'POST',

        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },

        body: JSON.stringify(payload),

        signal: AbortSignal.timeout(15000),
      });

      const resultat = await response.json() as {
        order_id?: string;
        checkout_url?: string;
        error?: string;
        message?: string;
      };

      // Gestion des erreurs retournées par NabooPay.
      if (!response.ok) {
        throw new Error(
          resultat.error ||
          resultat.message ||
          `Erreur NabooPay (${response.status}).`,
        );
      }

      // Vérification de la réponse.
      if (
        !resultat.order_id ||
        !resultat.checkout_url
      ) {
        throw new Error(
          'Réponse NabooPay invalide : identifiant ou URL manquant.',
        );
      }

      // Enregistrement des informations du prestataire.
      payment.providerTransactionId = resultat.order_id;
      payment.checkoutUrl = resultat.checkout_url;

      return await this.paymentRepository.save(payment);
    } catch (error) {
      // Une erreur de création ne doit jamais laisser
      // un paiement bloqué indéfiniment en attente.
      payment.status = PaymentStatus.FAILED;

      await this.paymentRepository.save(payment);

      if (error instanceof BadRequestException) {
        throw error;
      }

      throw new BadGatewayException(
        error instanceof Error
          ? `Impossible de créer le paiement NabooPay : ${error.message}`
          : 'Impossible de contacter NabooPay.',
      );
    }
  }

  // Traitement sécurisé d'un webhook NabooPay.
  async processWebhook(payload: {
    order_id?: string;
    transaction_status?: string;
    amount?: number;
    currency?: string;
    selected_payment_method?: string;
    paid_at?: string;
  }): Promise<{ message: string }> {
    
// Vérification des données essentielles.
if (
  !payload.order_id ||
  payload.transaction_status !== 'paid'
) {
  return {
    message: 'Notification ignorée.',
  };
}

// Ignorer les paiements de test NabooPay.
// Ces notifications ne doivent jamais activer un abonnement.
if (payload.order_id.startsWith('TEST_')) {
  return {
    message: 'Notification de test reçue. Aucun abonnement activé.',
  };
}
    // Vérification du montant et de la devise.
    if (
      payload.amount !== SUBSCRIPTION_PRICE ||
      payload.currency !== 'XOF'
    ) {
      throw new BadRequestException(
        'Montant ou devise du paiement invalide.',
      );
    }

    // Traitement dans une transaction SQL.
    await this.paymentRepository.manager.transaction(
      async (manager) => {
        const paymentRepository = manager.getRepository(Payment);
        const companyRepository = manager.getRepository(Company);

        // Recherche et verrouillage du paiement.
        const paiement = await paymentRepository.findOne({
          where: {
            providerTransactionId: payload.order_id,
          },
          lock: {
            mode: 'pessimistic_write',
          },
        });

        if (!paiement) {
          throw new NotFoundException(
            'Paiement NabooPay introuvable.',
          );
        }

        // Notification déjà traitée.
        if (paiement.status === PaymentStatus.SUCCESS) {
          return;
        }

        // Un paiement échoué ou annulé ne peut pas
        // être réactivé par un webhook tardif.
        if (paiement.status !== PaymentStatus.PENDING) {
          throw new BadRequestException(
            'Ce paiement ne peut plus être traité.',
          );
        }

        // Vérification du montant enregistré en base.
        if (
          paiement.amount !== SUBSCRIPTION_PRICE ||
          paiement.currency !== 'XOF'
        ) {
          throw new BadRequestException(
            'Les données du paiement en base sont invalides.',
          );
        }

        // Recherche et verrouillage de l'entreprise.
        const entreprise = await companyRepository.findOne({
          where: {
            id: paiement.entrepriseId,
          },
          lock: {
            mode: 'pessimistic_write',
          },
        });

        if (!entreprise) {
          throw new NotFoundException(
            'Entreprise associée au paiement introuvable.',
          );
        }

        // Vérification du statut administratif.
        if (
          entreprise.status !== CompanyStatus.ACTIVE ||
          !entreprise.isActive
        ) {
          throw new BadRequestException(
            'L’entreprise n’est pas administrativement active.',
          );
        }

        // Vérification du KYC.
        if (entreprise.kycStatus !== KycStatus.APPROVED) {
          throw new BadRequestException(
            'Le KYC de l’entreprise n’est pas approuvé.',
          );
        }

        // Détermination du moyen de paiement.
        const moyenPaiement =
          payload.selected_payment_method?.toLowerCase();

        if (moyenPaiement === 'wave') {
          paiement.paymentMethod = PaymentMethod.WAVE;
        } else if (moyenPaiement === 'orange_money') {
          paiement.paymentMethod = PaymentMethod.ORANGE_MONEY;
        }

        // Enregistrement de la confirmation.
        const maintenant = new Date();

        paiement.status = PaymentStatus.SUCCESS;
        paiement.paidAt = maintenant;
        paiement.paymentReference = payload.order_id ?? null;

        await paymentRepository.save(paiement);

        // Activation de l'abonnement pour 30 jours.
        entreprise.subscriptionStatus = SubscriptionStatus.ACTIVE;
        entreprise.subscriptionStartedAt = maintenant;
        entreprise.subscriptionEndsAt = new Date(
          maintenant.getTime() +
          SUBSCRIPTION_DURATION_DAYS * 24 * 60 * 60 * 1000,
        );
        entreprise.paymentConfirmedAt = maintenant;
        paiement.paymentReference = payload.order_id ?? null;

        await companyRepository.save(entreprise);
      },
    );

    return {
      message: 'Paiement confirmé et abonnement activé.',
    };
  }
}