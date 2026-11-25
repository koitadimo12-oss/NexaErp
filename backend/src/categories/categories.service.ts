import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';

import { Repository, DataSource } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';

import { Company } from '../companies/company.entity';
import { TenantConnectionService } from '../database/tenant-connection.service';

import { Category } from './entities/category.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Company, 'central')
    private readonly companyRepository: Repository<Company>,

    private readonly tenantConnectionService: TenantConnectionService,
  ) {}

  // Récupère la connexion à la base de l'entreprise.
  private async getTenantConnection(entrepriseId: string): Promise<DataSource> {
    const entreprise = await this.companyRepository.findOneBy({
      id: entrepriseId,
      isActive: true,
    });

    if (!entreprise) {
      throw new UnauthorizedException(
        'Entreprise introuvable ou inactive.',
      );
    }

    return this.tenantConnectionService.getConnection(
      entreprise.databaseName,
    );
  }

  // Récupère le repository des catégories.
  private async getCategoryRepository(
    entrepriseId: string,
  ): Promise<Repository<Category>> {
    const connection = await this.getTenantConnection(entrepriseId);
    return connection.getRepository(Category);
  }

  // Liste les catégories de l'entreprise.
  async findAll(entrepriseId: string) {
    const repository = await this.getCategoryRepository(entrepriseId);

    return repository.find({
      where: { entrepriseId },
      order: { createdAt: 'DESC' },
    });
  }

  // Recherche une catégorie.
  async findById(categoryId: string, entrepriseId: string) {
    const repository = await this.getCategoryRepository(entrepriseId);

    const category = await repository.findOne({
      where: {
        id: categoryId,
        entrepriseId,
      },
    });

    if (!category) {
      throw new NotFoundException('Catégorie introuvable.');
    }

    return category;
  }

  // Crée une catégorie.
  async create(entrepriseId: string, dto: CreateCategoryDto) {
    const repository = await this.getCategoryRepository(entrepriseId);

    const categoryExistante = await repository.findOne({
      where: {
        nom: dto.nom,
        entrepriseId,
      },
    });

    if (categoryExistante) {
      throw new ConflictException(
        'Une catégorie avec ce nom existe déjà.',
      );
    }

    const nouvelleCategorie = repository.create({
      ...dto,
      entrepriseId,
    });

    const categorieEnregistree = await repository.save(
      nouvelleCategorie,
    );

    return {
      message: 'Catégorie créée avec succès.',
      category: categorieEnregistree,
    };
  }

  // Modifie une catégorie.
  async update(
    categoryId: string,
    entrepriseId: string,
    dto: UpdateCategoryDto,
  ) {
    const repository = await this.getCategoryRepository(entrepriseId);

    const category = await repository.findOne({
      where: {
        id: categoryId,
        entrepriseId,
      },
    });

    if (!category) {
      throw new NotFoundException('Catégorie introuvable.');
    }

    if (dto.nom && dto.nom !== category.nom) {
      const nomExistant = await repository.findOne({
        where: {
          nom: dto.nom,
          entrepriseId,
        },
      });

      if (nomExistant) {
        throw new ConflictException(
          'Une catégorie avec ce nom existe déjà.',
        );
      }
    }

    Object.assign(category, dto);

    const categorieModifiee = await repository.save(category);

    return {
      message: 'Catégorie modifiée avec succès.',
      category: categorieModifiee,
    };
  }

  // Supprime une catégorie.
  async remove(categoryId: string, entrepriseId: string) {
    const repository = await this.getCategoryRepository(entrepriseId);

    const category = await repository.findOne({
      where: {
        id: categoryId,
        entrepriseId,
      },
    });

    if (!category) {
      throw new NotFoundException('Catégorie introuvable.');
    }

    await repository.remove(category);

    return {
      message: 'Catégorie supprimée avec succès.',
    };
  }
}