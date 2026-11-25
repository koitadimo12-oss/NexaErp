import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Company } from '../companies/company.entity';
import { TenantConnectionService } from '../database/tenant-connection.service';
import { Fournisseur } from './fournisseur.entity';

import { CreateFournisseurDto } from './dto/create-fournisseur.dto';
import { UpdateFournisseurDto } from './dto/update-fournisseur.dto';

@Injectable()
export class FournisseursService {
  constructor(
    @InjectRepository(Company, 'central')
    private readonly companyRepository: Repository<Company>,

    private readonly tenantConnectionService: TenantConnectionService,
  ) {}

  // Récupère la connexion de l'entreprise.
  private async getTenantConnection(entrepriseId: string) {
    const company = await this.companyRepository.findOne({
      where: {
        id: entrepriseId,
        isActive: true,
      },
    });

    if (!company) {
      throw new UnauthorizedException('Entreprise inactive ou introuvable');
    }

    return this.tenantConnectionService.getConnection(
      company.databaseName,
    );
  }

  // Récupère le repository des fournisseurs.
  private async getFournisseurRepository(entrepriseId: string) {
    const connection = await this.getTenantConnection(entrepriseId);

    return connection.getRepository(Fournisseur);
  }

  // Liste les fournisseurs de l'entreprise.
  async findAll(entrepriseId: string) {
    const repository = await this.getFournisseurRepository(entrepriseId);

    return repository.find({
      where: { entrepriseId },
      order: { dateCreation: 'DESC' },
    });
  }

  // Recherche un fournisseur par son identifiant.
  async findOne(entrepriseId: string, id: string) {
    const repository = await this.getFournisseurRepository(entrepriseId);

    const fournisseur = await repository.findOne({
      where: {
        id,
        entrepriseId,
      },
    });

    if (!fournisseur) {
      throw new NotFoundException('Fournisseur introuvable');
    }

    return fournisseur;
  }

  // Crée un fournisseur.
  async create(
    entrepriseId: string,
    dto: CreateFournisseurDto,
  ) {
    const repository = await this.getFournisseurRepository(entrepriseId);

    if (dto.email) {
      const existing = await repository.findOne({
        where: {
          email: dto.email,
          entrepriseId,
        },
      });

      if (existing) {
        throw new ConflictException(
          'Un fournisseur avec cet email existe déjà',
        );
      }
    }

    const fournisseur = repository.create({
      ...dto,
      entrepriseId,
    });

    return repository.save(fournisseur);
  }

  // Modifie un fournisseur.
  async update(
    entrepriseId: string,
    id: string,
    dto: UpdateFournisseurDto,
  ) {
    const repository = await this.getFournisseurRepository(entrepriseId);

    const fournisseur = await this.findOne(entrepriseId, id);

    if (dto.email) {
      const existing = await repository.findOne({
        where: {
          email: dto.email,
          entrepriseId,
        },
      });

      if (existing && existing.id !== id) {
        throw new ConflictException(
          'Un fournisseur avec cet email existe déjà',
        );
      }
    }

    Object.assign(fournisseur, dto);

    return repository.save(fournisseur);
  }

  // Supprime un fournisseur.
  async remove(entrepriseId: string, id: string) {
    const repository = await this.getFournisseurRepository(entrepriseId);

    const fournisseur = await this.findOne(entrepriseId, id);

    await repository.remove(fournisseur);

    return {
      message: 'Fournisseur supprimé avec succès',
    };
  }
}