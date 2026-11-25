import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SuspendCompanyDto } from './dto/suspend-company.dto';
import {
  Company,
  CompanyStatus,
  KycStatus,
  SubscriptionStatus,
} from '../company.entity';

import { KycDocument } from '../kyc-document.entity';
import { RejectKycDto } from './dto/reject-kyc.dto';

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
          kycStatus: true,
          subscriptionStatus: true,
          trialStartedAt: true,
          trialEndsAt: true,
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
        kycStatus: true,
        kycSubmittedAt: true,
        kycValidatedAt: true,
        kycRejectionReason: true,
        subscriptionStatus: true,
        trialStartedAt: true,
        trialEndsAt: true,
        activatedAt: true,
        suspendedAt: true,
        suspensionReason: true,
        isActive: true,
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

 
  // Active une entreprise en attente et démarre son essai gratuit de 30 jours.
async activateCompany(companyId: string) {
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

      // Vérifie que le dossier KYC est approuvé.
      if (entreprise.kycStatus !== KycStatus.APPROVED) {
        throw new BadRequestException(
          'Le dossier KYC doit être approuvé avant activation.',
        );
      }

      // Seule une entreprise en attente peut être activée.
      if (
        entreprise.status !== CompanyStatus.PENDING ||
        entreprise.isActive
      ) {
        throw new BadRequestException(
          'Seule une entreprise en attente peut être activée.',
        );
      }

      // Empêche une deuxième activation ou un nouvel essai gratuit.
      if (
        entreprise.subscriptionStatus !==
          SubscriptionStatus.NOT_STARTED ||
        entreprise.activatedAt !== null
      ) {
        throw new BadRequestException(
          'Cette entreprise a déjà été activée ou possède un abonnement.',
        );
      }

      const maintenant = new Date();

      const finEssai = new Date(maintenant);
      finEssai.setDate(finEssai.getDate() + 30);

      entreprise.status = CompanyStatus.ACTIVE;
      entreprise.isActive = true;
      entreprise.subscriptionStatus = SubscriptionStatus.TRIAL;
      entreprise.trialStartedAt = maintenant;
      entreprise.trialEndsAt = finEssai;
      entreprise.activatedAt = maintenant;
      entreprise.suspendedAt = null;
      entreprise.suspensionReason = null;

      const entrepriseEnregistree =
        await repository.save(entreprise);

      return this.formatCompanyResponse(entrepriseEnregistree);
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

        if (
          entreprise.subscriptionStatus ===
          SubscriptionStatus.NOT_STARTED ||
          entreprise.subscriptionStatus ===
          SubscriptionStatus.CANCELLED
        ) {
          throw new BadRequestException(
            'L’abonnement de cette entreprise ne permet pas sa réactivation.',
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