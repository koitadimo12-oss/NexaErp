import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import {
  Company,
  CompanyStatus,
  KycStatus,
  SubscriptionStatus,
} from '../company.entity';

import { KycDocument } from '../kyc-document.entity';

import {
  Payment,
  PaymentStatus,
  SubscriptionPlan,
} from '../../payments/payement.entity';

import { RejectKycDto } from './dto/reject-kyc.dto';
import { SuspendCompanyDto } from './dto/suspend-company.dto';
import { ConfirmPaymentDto } from '../dto/confirm-payment.dto';

@Injectable()
export class CompaniesAdminService {
  constructor(
    @InjectRepository(Company, 'central')
    private readonly companyRepository: Repository<Company>,

    @InjectRepository(KycDocument, 'central')
    private readonly documentRepository: Repository<KycDocument>,
  ) {}

  // Retourne une réponse administrative limitée.
  private formatCompanyResponse(entreprise: Company) {
    return {
      id: entreprise.id,
      name: entreprise.name,
      slug: entreprise.slug,
      email: entreprise.email,
      phone: entreprise.phone,

      status: entreprise.status,
      isActive: entreprise.isActive,

      kycStatus: entreprise.kycStatus,
      kycValidatedAt: entreprise.kycValidatedAt,
      kycRejectionReason: entreprise.kycRejectionReason,

      subscriptionStatus: entreprise.subscriptionStatus,
      trialStartedAt: entreprise.trialStartedAt,
      trialEndsAt: entreprise.trialEndsAt,

      subscriptionStartedAt: entreprise.subscriptionStartedAt,
      subscriptionEndsAt: entreprise.subscriptionEndsAt,
      paymentConfirmedAt: entreprise.paymentConfirmedAt,
      paymentReference: entreprise.paymentReference,

      activatedAt: entreprise.activatedAt,
      suspendedAt: entreprise.suspendedAt,
      suspensionReason: entreprise.suspensionReason,

      updatedAt: entreprise.updatedAt,
    };
  }

  // Retourne la liste paginée des entreprises.
  async findAll(page = 1, limit = 20) {
    const pageValide =
      Number.isFinite(page) && Number.isInteger(page)
        ? Math.max(1, page)
        : 1;

    const limiteValide =
      Number.isFinite(limit) && Number.isInteger(limit)
        ? Math.min(100, Math.max(1, limit))
        : 20;

    const [entreprises, total] =
      await this.companyRepository.findAndCount({
        select: {
          id: true,
          name: true,
          slug: true,
          email: true,
          phone: true,

          status: true,
          isActive: true,
          kycStatus: true,

          subscriptionStatus: true,
          trialStartedAt: true,
          trialEndsAt: true,

          subscriptionStartedAt: true,
          subscriptionEndsAt: true,
          paymentConfirmedAt: true,
          paymentReference: true,

          activatedAt: true,
          suspendedAt: true,

          createdAt: true,
        },

        order: {
          createdAt: 'DESC',
        },

        skip: (pageValide - 1) * limiteValide,
        take: limiteValide,
      });

    return {
      data: entreprises,
      pagination: {
        total,
        page: pageValide,
        limit: limiteValide,
        totalPages: Math.ceil(total / limiteValide),
      },
    };
  }

  // Retourne les informations administratives d'une entreprise.
  async findOne(companyId: string) {
    const entreprise = await this.companyRepository.findOne({
      where: { id: companyId },

      select: {
        id: true,
        name: true,
        slug: true,
        databaseName: true,
        address: true,
        phone: true,
        email: true,
        language: true,

        status: true,
        isActive: true,

        kycStatus: true,
        kycSubmittedAt: true,
        kycValidatedAt: true,
        kycRejectionReason: true,

        subscriptionStatus: true,
        trialStartedAt: true,
        trialEndsAt: true,

        subscriptionStartedAt: true,
        subscriptionEndsAt: true,
        paymentConfirmedAt: true,
        paymentReference: true,

        activatedAt: true,
        suspendedAt: true,
        suspensionReason: true,

        createdAt: true,
        updatedAt: true,
      },
    });

    if (!entreprise) {
      throw new NotFoundException('Entreprise introuvable.');
    }

    return entreprise;
  }

  // Retourne les documents KYC d'une entreprise.
  async findKycDocuments(companyId: string) {
    const entreprise = await this.companyRepository.findOne({
      where: { id: companyId },

      select: {
        id: true,
        name: true,
      },
    });

    if (!entreprise) {
      throw new NotFoundException('Entreprise introuvable.');
    }

    const documents = await this.documentRepository.find({
      where: { companyId },

      select: {
        id: true,
        documentType: true,
        originalName: true,
        mimeType: true,
        fileSize: true,
        createdAt: true,
      },

      order: {
        createdAt: 'DESC',
      },
    });

    return {
      entreprise: entreprise.name,
      totalDocuments: documents.length,
      documents,
    };
  }

  // Approuve le dossier KYC avec verrouillage transactionnel.
  async approveKyc(companyId: string) {
    return this.companyRepository.manager.transaction(
      async (manager) => {
        const repository = manager.getRepository(Company);

        const entreprise = await repository.findOne({
          where: { id: companyId },
          lock: { mode: 'pessimistic_write' },
        });

        if (!entreprise) {
          throw new NotFoundException('Entreprise introuvable.');
        }

        if (entreprise.kycStatus !== KycStatus.PENDING) {
          throw new BadRequestException(
            'Le dossier KYC doit être en attente pour être approuvé.',
          );
        }

        entreprise.kycStatus = KycStatus.APPROVED;
        entreprise.kycValidatedAt = new Date();
        entreprise.kycRejectionReason = null;

        const entrepriseEnregistree =
          await repository.save(entreprise);

        return this.formatCompanyResponse(entrepriseEnregistree);
      },
    );
  }

  // Rejette le dossier KYC avec un motif obligatoire.
  async rejectKyc(
    companyId: string,
    dto: RejectKycDto,
  ) {
    return this.companyRepository.manager.transaction(
      async (manager) => {
        const repository = manager.getRepository(Company);

        const entreprise = await repository.findOne({
          where: { id: companyId },
          lock: { mode: 'pessimistic_write' },
        });

        if (!entreprise) {
          throw new NotFoundException('Entreprise introuvable.');
        }

        if (entreprise.kycStatus !== KycStatus.PENDING) {
          throw new BadRequestException(
            'Le dossier KYC doit être en attente pour être rejeté.',
          );
        }

        const motif = dto.reason.trim();

        if (!motif) {
          throw new BadRequestException(
            'Le motif de rejet est obligatoire.',
          );
        }

        entreprise.kycStatus = KycStatus.REJECTED;
        entreprise.kycValidatedAt = new Date();
        entreprise.kycRejectionReason = motif;

        const entrepriseEnregistree =
          await repository.save(entreprise);

        return this.formatCompanyResponse(entrepriseEnregistree);
      },
    );
  }

  // Confirme un paiement précis et active l'abonnement pour 30 jours.
  
async confirmPayment(
  companyId: string,
  dto: ConfirmPaymentDto,
) {
  return this.companyRepository.manager.transaction(
    async (manager) => {
      const companyRepository = manager.getRepository(Company);
      const paymentRepository = manager.getRepository(Payment);

      // 1. Verrouille d'abord le paiement.
      const paiement = await paymentRepository.findOne({
        where: {
          id: dto.paymentId,
          entrepriseId: companyId,
        },
        lock: { mode: 'pessimistic_write' },
      });

      if (!paiement) {
        throw new NotFoundException(
          'Demande de paiement introuvable pour cette entreprise.',
        );
      }

      if (paiement.status !== PaymentStatus.PENDING) {
        throw new BadRequestException(
          'Ce paiement ne peut plus être confirmé.',
        );
      }
      // Vérifie le montant officiel de la formule.
const montantAttendu =
  paiement.plan === SubscriptionPlan.YEARLY ? 15000 : 3000;

if (paiement.amount !== montantAttendu) {
  throw new BadRequestException(
    'Le montant du paiement ne correspond pas au tarif de la formule.',
  );
}

if (paiement.currency !== 'XOF') {
  throw new BadRequestException(
    'La devise du paiement est invalide.',
  );
}

      // 2. Verrouille ensuite l'entreprise.
      const entreprise = await companyRepository.findOne({
        where: { id: companyId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!entreprise) {
        throw new NotFoundException('Entreprise introuvable.');
      }

      if (entreprise.kycStatus !== KycStatus.APPROVED) {
        throw new BadRequestException(
          'Le dossier KYC doit être approuvé avant de confirmer le paiement.',
        );
      }

      if (
        entreprise.status !== CompanyStatus.ACTIVE ||
        !entreprise.isActive
      ) {
        throw new BadRequestException(
          'Cette entreprise doit être administrativement active.',
        );
      }

      if (
        entreprise.subscriptionStatus === SubscriptionStatus.ACTIVE &&
        entreprise.subscriptionEndsAt &&
        entreprise.subscriptionEndsAt > new Date()
      ) {
        throw new BadRequestException(
          'Un abonnement payant est déjà actif.',
        );
      }

      // 3. Calcule la durée selon la formule.
      const maintenant = new Date();
      const finAbonnement = new Date(maintenant);

      const dureeJours =
        paiement.plan === SubscriptionPlan.YEARLY ? 365 : 30;

      finAbonnement.setDate(
        finAbonnement.getDate() + dureeJours,
      );

      // 4. Confirme le paiement.
      paiement.status = PaymentStatus.SUCCESS;
      paiement.paidAt = maintenant;

      if (dto.paymentReference?.trim()) {
        paiement.paymentReference = dto.paymentReference.trim();
      }

      await paymentRepository.save(paiement);

      // 5. Active l'abonnement.
      entreprise.subscriptionStatus = SubscriptionStatus.ACTIVE;
      entreprise.subscriptionStartedAt = maintenant;
      entreprise.subscriptionEndsAt = finAbonnement;
      entreprise.paymentConfirmedAt = maintenant;
      entreprise.paymentReference = paiement.paymentReference;

      const entrepriseEnregistree =
        await companyRepository.save(entreprise);

      return {
        entreprise: this.formatCompanyResponse(entrepriseEnregistree),
        paiement: {
          id: paiement.id,
          orderId: paiement.orderId,
          status: paiement.status,
          amount: paiement.amount,
          currency: paiement.currency,
          paymentMethod: paiement.paymentMethod,
          paymentReference: paiement.paymentReference,
          paidAt: paiement.paidAt,
        },
      };
    },
  );
}
  // Suspend une entreprise avec un motif obligatoire.
  async suspendCompany(
    companyId: string,
    dto: SuspendCompanyDto,
  ) {
    return this.companyRepository.manager.transaction(
      async (manager) => {
        const repository = manager.getRepository(Company);

        const entreprise = await repository.findOne({
          where: { id: companyId },
          lock: { mode: 'pessimistic_write' },
        });

        if (!entreprise) {
          throw new NotFoundException('Entreprise introuvable.');
        }

        if (
          entreprise.status !== CompanyStatus.ACTIVE ||
          !entreprise.isActive
        ) {
          throw new BadRequestException(
            'Seule une entreprise active peut être suspendue.',
          );
        }

        const motif = dto.reason.trim();

        if (motif.length < 5 || motif.length > 500) {
          throw new BadRequestException(
            'Le motif doit contenir entre 5 et 500 caractères.',
          );
        }

        entreprise.status = CompanyStatus.SUSPENDED;
        entreprise.isActive = false;
        entreprise.suspendedAt = new Date();
        entreprise.suspensionReason = motif;

        const entrepriseEnregistree =
          await repository.save(entreprise);

        return this.formatCompanyResponse(entrepriseEnregistree);
      },
    );
  }

  // Réactive une entreprise suspendue sans renouveler son abonnement.
  async reactivateCompany(companyId: string) {
    return this.companyRepository.manager.transaction(
      async (manager) => {
        const repository = manager.getRepository(Company);

        const entreprise = await repository.findOne({
          where: { id: companyId },
          lock: { mode: 'pessimistic_write' },
        });

        if (!entreprise) {
          throw new NotFoundException('Entreprise introuvable.');
        }

        if (entreprise.status !== CompanyStatus.SUSPENDED) {
          throw new BadRequestException(
            'Seule une entreprise suspendue peut être réactivée.',
          );
        }

        if (entreprise.kycStatus !== KycStatus.APPROVED) {
          throw new BadRequestException(
            'Le dossier KYC doit être approuvé pour réactiver cette entreprise.',
          );
        }

        const maintenant = new Date();

        let abonnementValide = false;

        // Vérifie si l'essai gratuit est encore valide.
        if (
          entreprise.subscriptionStatus === SubscriptionStatus.TRIAL &&
          entreprise.trialEndsAt &&
          entreprise.trialEndsAt > maintenant
        ) {
          abonnementValide = true;
        }

        // Vérifie si l'abonnement payant est encore valide.
        if (
          entreprise.subscriptionStatus === SubscriptionStatus.ACTIVE &&
          entreprise.subscriptionEndsAt &&
          entreprise.subscriptionEndsAt > maintenant
        ) {
          abonnementValide = true;
        }

        if (!abonnementValide) {
          throw new BadRequestException(
            'L’abonnement est expiré ou invalide. Un paiement doit être confirmé avant de rétablir l’accès.',
          );
        }

        entreprise.status = CompanyStatus.ACTIVE;
        entreprise.isActive = true;
        entreprise.suspendedAt = null;
        entreprise.suspensionReason = null;

        const entrepriseEnregistree =
          await repository.save(entreprise);

        return this.formatCompanyResponse(entrepriseEnregistree);
      },
    );
  }
}