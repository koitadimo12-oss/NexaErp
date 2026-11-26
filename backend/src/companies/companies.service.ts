import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import {
  Company,
  CompanyStatus,
  SubscriptionStatus,
} from './company.entity';

import { UpdateCompanyDto } from './dto/update-company.dto';

@Injectable()
export class CompaniesService {
  constructor(
    @InjectRepository(Company, 'central')
    private readonly companyRepository: Repository<Company>,
  ) {}

  // Récupère les informations de l'entreprise connectée.
  async findMyCompany(entrepriseId: string): Promise<Company> {
    const company = await this.companyRepository.findOne({
      where: { id: entrepriseId },
    });

    if (!company) {
      throw new NotFoundException('Entreprise introuvable.');
    }

    return company;
  }

  // Modifie uniquement les informations autorisées de l'entreprise.
  async updateMyCompany(
    entrepriseId: string,
    updateCompanyDto: UpdateCompanyDto,
  ): Promise<Company> {
    const company = await this.findMyCompany(entrepriseId);

    if (updateCompanyDto.name !== undefined) {
      company.name = updateCompanyDto.name;
    }

    if (updateCompanyDto.address !== undefined) {
      company.address = updateCompanyDto.address;
    }

    if (updateCompanyDto.phone !== undefined) {
      company.phone = updateCompanyDto.phone;
    }

    if (updateCompanyDto.email !== undefined) {
      company.email = updateCompanyDto.email;
    }

    if (updateCompanyDto.language !== undefined) {
      company.language = updateCompanyDto.language;
    }

    return this.companyRepository.save(company);
  }

  // Démarre l'essai gratuit de 30 jours une seule fois.
  async startTrial(entrepriseId: string): Promise<Company> {
    const entreprise = await this.findMyCompany(entrepriseId);

    if (
      entreprise.status === CompanyStatus.SUSPENDED ||
      entreprise.status === CompanyStatus.REJECTED
    ) {
      throw new ForbiddenException(
        'Cette entreprise n’est pas autorisée à démarrer un essai.',
      );
    }

    if (
      entreprise.subscriptionStatus !==
        SubscriptionStatus.NOT_STARTED ||
      entreprise.trialStartedAt ||
      entreprise.activatedAt
    ) {
      throw new ConflictException(
        'Un essai ou un abonnement a déjà été démarré pour cette entreprise.',
      );
    }

    const dateDebut = new Date();
    const dateFin = new Date(dateDebut);

    dateFin.setDate(dateFin.getDate() + 30);

    const resultat = await this.companyRepository
      .createQueryBuilder()
      .update(Company)
      .set({
        status: CompanyStatus.ACTIVE,
        isActive: true,
        subscriptionStatus: SubscriptionStatus.TRIAL,
        trialStartedAt: dateDebut,
        trialEndsAt: dateFin,
        activatedAt: dateDebut,
        suspendedAt: null,
        suspensionReason: null,
      })
      .where('id = :id', { id: entrepriseId })
      .andWhere('subscriptionStatus = :statut', {
        statut: SubscriptionStatus.NOT_STARTED,
      })
      .andWhere('trialStartedAt IS NULL')
      .andWhere('activatedAt IS NULL')
      .andWhere('status NOT IN (:...statuts)', {
        statuts: [
          CompanyStatus.SUSPENDED,
          CompanyStatus.REJECTED,
        ],
      })
      .execute();

    if (resultat.affected !== 1) {
      throw new ConflictException(
        'Impossible de démarrer l’essai. Vérifiez le statut de votre entreprise.',
      );
    }

    return this.findMyCompany(entrepriseId);
  }
}