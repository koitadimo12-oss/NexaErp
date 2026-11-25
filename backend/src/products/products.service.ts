
import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';

import { Company } from '../companies/company.entity';
import { Product } from './entities/product.entity';
import { TenantConnectionService } from '../database/tenant-connection.service';

import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
  constructor(
    // Accès aux entreprises dans la base centrale.
    @InjectRepository(Company, 'central')
    private readonly companyRepository: Repository<Company>,

    // Gestion des connexions multi-tenant.
    private readonly tenantConnectionService: TenantConnectionService,
  ) {}

  // Récupère la connexion à la base de l'entreprise.
  private async getTenantConnection(
    entrepriseId: string,
  ): Promise<DataSource> {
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

  // Récupère le repository Product de l'entreprise.
  private async getProductRepository(
    entrepriseId: string,
  ): Promise<Repository<Product>> {
    const connection = await this.getTenantConnection(entrepriseId);
    return connection.getRepository(Product);
  }

  // Liste les produits de l'entreprise.
  async findAll(entrepriseId: string) {
    const repository = await this.getProductRepository(entrepriseId);

    return repository.find({
      where: { entrepriseId },
      order: { createdAt: 'DESC' },
    });
  }

  // Recherche un produit par son identifiant.
  async findById(productId: string, entrepriseId: string) {
    const repository = await this.getProductRepository(entrepriseId);

    const product = await repository.findOne({
      where: {
        id: productId,
        entrepriseId,
      },
    });

    if (!product) {
      throw new NotFoundException('Produit introuvable.');
    }

    return product;
  }

  // Crée un produit dans l'entreprise.
  async create(entrepriseId: string, dto: CreateProductDto) {
    const repository = await this.getProductRepository(entrepriseId);

    const produitExistant = await repository.findOne({
      where: {
        reference: dto.reference,
        entrepriseId,
      },
    });

    if (produitExistant) {
      throw new ConflictException(
        'Un produit avec cette référence existe déjà.',
      );
    }

    const nouveauProduit = repository.create({
      ...dto,
      entrepriseId,
    });

    const produitEnregistre = await repository.save(nouveauProduit);

    return {
      message: 'Produit créé avec succès.',
      produit: produitEnregistre,
    };
  }

  // Modifie un produit de l'entreprise.
  async update(
    productId: string,
    entrepriseId: string,
    dto: UpdateProductDto,
  ) {
    const repository = await this.getProductRepository(entrepriseId);

    const product = await repository.findOne({
      where: {
        id: productId,
        entrepriseId,
      },
    });

    if (!product) {
      throw new NotFoundException('Produit introuvable.');
    }

    if (dto.reference && dto.reference !== product.reference) {
      const referenceExistante = await repository.findOne({
        where: {
          reference: dto.reference,
          entrepriseId,
        },
      });

      if (referenceExistante) {
        throw new ConflictException(
          'Un produit avec cette référence existe déjà.',
        );
      }
    }

    Object.assign(product, dto);

    const produitModifie = await repository.save(product);

    return {
      message: 'Produit modifié avec succès.',
      produit: produitModifie,
    };
  }

  // Supprime un produit de l'entreprise.
  async remove(productId: string, entrepriseId: string) {
    const repository = await this.getProductRepository(entrepriseId);

    const product = await repository.findOne({
      where: {
        id: productId,
        entrepriseId,
      },
    });

    if (!product) {
      throw new NotFoundException('Produit introuvable.');
    }

    await repository.remove(product);

    return {
      message: 'Produit supprimé avec succès.',
    };
  }
}
