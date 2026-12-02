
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

import { randomUUID } from 'crypto';

import {
  Payment,
  PaymentStatus,
  PaymentMethod,
  SubscriptionPlan,
} from './payement.entity';

import {
  Company,
  CompanyStatus,
  KycStatus,
  SubscriptionStatus,
} from '../companies/company.entity';

import { CreatePaymentDto } from './dto/create-payment.dto';

// Configuration des abonnements NexaERP.
const SUBSCRIPTION_PLANS = {
  [SubscriptionPlan.MONTHLY]: {
    price: 3000,
    durationDays: 30,
    name: 'Abonnement NexaERP mensuel',
    description: 'Abonnement mensuel NexaERP - 30 jours.',
  },

  [SubscriptionPlan.YEARLY]: {
    price: 15000,
    durationDays: 365,
    name: 'Abonnement NexaERP annuel',
    description: 'Abonnement annuel NexaERP - 365 jours.',
  },
};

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

  // Création d'un paiement avec NabooPay.
  async createPayment(
    entrepriseId: string,
    dto: CreatePaymentDto,
  ): Promise<Payment> {
    if (!entrepriseId) {
      throw new BadRequestException(
        'Entreprise non identifiée.',
      );
    }

    // Vérification du moyen de paiement.
    const methodePaiement =
      dto.paymentMethod === PaymentMethod.WAVE
        ? 'wave'
        : dto.paymentMethod === PaymentMethod.ORANGE_MONEY
          ? 'orange_money'
          : null;

    if (!methodePaiement) {
      throw new BadRequestException(
        'Visa et Mastercard sont temporairement indisponibles. Veuillez utiliser Wave ou Orange Money.',
      );
    }

    // Vérification de la formule.
    const formule = SUBSCRIPTION_PLANS[dto.plan];

    if (!formule) {
      throw new BadRequestException(
        'Formule d’abonnement invalide.',
      );
    }

    // Récupération de la configuration NabooPay.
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

        // Création du paiement NexaERP.
        const nouveauPaiement = paymentRepository.create({
          entrepriseId,

          orderId: `NEXA-${randomUUID()}`,

          paymentMethod: dto.paymentMethod,
          plan: dto.plan,
          provider: 'NABOOPAY',

          amount: formule.price,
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
      // Préparation de la requête NabooPay.
      const payload = {
        method_of_payment: [methodePaiement],

        products: [
          {
            name: formule.name,
            price: formule.price,
            quantity: 1,
            description: formule.description,
          },
        ],

        // Les frais sont supportés par NexaERP.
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

      // Gestion des erreurs NabooPay.
      if (!response.ok) {
        throw new Error(
          resultat.error ||
          resultat.message ||
          `Erreur NabooPay (${response.status}).`,
        );
      }

      // Vérification de la réponse.
      if (
        typeof resultat.order_id !== 'string' ||
        !resultat.order_id.trim() ||
        typeof resultat.checkout_url !== 'string' ||
        !resultat.checkout_url.trim()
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
  // Le résultat peut être incertain :
  // NabooPay a peut-être créé le paiement malgré l'erreur réseau.
  // On conserve donc le statut PENDING.
  throw new BadGatewayException(
    error instanceof Error
      ? `Résultat de la création du paiement incertain : ${error.message}. Vérification nécessaire avant toute nouvelle tentative.`
      : 'Résultat de la création du paiement incertain. Vérification nécessaire avant toute nouvelle tentative.',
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
      typeof payload.order_id !== 'string' ||
      !payload.order_id.trim() ||
      payload.transaction_status !== 'paid'
    ) {
      return {
        message: 'Notification ignorée.',
      };
    }

    // Ignorer les paiements de test.
    if (payload.order_id.startsWith('TEST_')) {
      return {
        message: 'Notification de test reçue. Aucun abonnement activé.',
      };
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

        // Vérification de la formule enregistrée.
        const formule = SUBSCRIPTION_PLANS[paiement.plan];

        if (!formule) {
          throw new BadRequestException(
            'Formule d’abonnement enregistrée invalide.',
          );
        }

        // Vérification du montant et de la devise.
        if (
          typeof payload.amount !== 'number' ||
          !Number.isFinite(payload.amount) ||
          payload.amount !== paiement.amount ||
          paiement.amount !== formule.price ||
          payload.currency !== paiement.currency ||
          paiement.currency !== 'XOF'
        ) {
          throw new BadRequestException(
            'Montant ou devise du paiement invalide.',
          );
        }

        // Vérification du moyen de paiement.
        const moyenPaiement =
          payload.selected_payment_method?.toLowerCase();

        const methodeConfirmee =
          moyenPaiement === 'wave'
            ? PaymentMethod.WAVE
            : moyenPaiement === 'orange_money'
              ? PaymentMethod.ORANGE_MONEY
              : null;

        if (
          !methodeConfirmee ||
          methodeConfirmee !== paiement.paymentMethod
        ) {
          throw new BadRequestException(
            'Le moyen de paiement confirmé ne correspond pas à la demande initiale.',
          );
        }

        paiement.paymentMethod = methodeConfirmee;

        // Vérification du statut administratif.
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

        // Enregistrement de la confirmation.
        const maintenant = new Date();

        paiement.status = PaymentStatus.SUCCESS;
        paiement.paidAt = maintenant;
        paiement.paymentReference = payload.order_id ?? null;

        await paymentRepository.save(paiement);

        // Activation de l'abonnement selon la formule.
        entreprise.subscriptionStatus = SubscriptionStatus.ACTIVE;

        entreprise.subscriptionStartedAt = maintenant;

        entreprise.subscriptionEndsAt = new Date(
          maintenant.getTime() +
          formule.durationDays * 24 * 60 * 60 * 1000,
        );

        entreprise.paymentConfirmedAt = maintenant;
        entreprise.paymentReference = paiement.paymentReference;

        await companyRepository.save(entreprise);
      },
    );

    return {
      message: 'Paiement confirmé et abonnement activé.',
    };
  }
}
