import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';

import { Company } from '../companies/company.entity';
import { TenantConnectionService } from '../database/tenant-connection.service';

import { Fournisseur } from '../fournisseurs/fournisseur.entity';
import { Product } from '../products/entities/product.entity';
import { Stock } from '../stock/entities/stock.entity';
import { MouvementStock } from '../stock/entities/mouvement-stock.entity';

import { Achat, StatutAchat } from './entities/achat.entity';
import { LigneAchat } from './entities/ligne-achat.entity';

import { CreateAchatDto } from './dto/create-achat.dto';

@Injectable()
export class AchatsService {
  constructor(
    @InjectRepository(Company, 'central')
    private readonly companyRepository: Repository<Company>,

    private readonly tenantConnectionService: TenantConnectionService,
  ) {}

  // Récupère la connexion de l'entreprise.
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

  // Liste les achats de l'entreprise.
  async findAll(entrepriseId: string) {
    const connection = await this.getTenantConnection(entrepriseId);

    const achats = await connection.getRepository(Achat).find({
      where: { entrepriseId },
      order: { createdAt: 'DESC' },
    });

    const lignesRepository = connection.getRepository(LigneAchat);

    return Promise.all(
      achats.map(async (achat) => ({
        ...achat,
        lignes: await lignesRepository.find({
          where: {
            achatId: achat.id,
            entrepriseId,
          },
        }),
      })),
    );
  }

  // Consulte un achat avec ses lignes.
  async findOne(entrepriseId: string, achatId: string) {
    const connection = await this.getTenantConnection(entrepriseId);

    const achat = await connection.getRepository(Achat).findOne({
      where: {
        id: achatId,
        entrepriseId,
      },
    });

    if (!achat) {
      throw new NotFoundException('Achat introuvable.');
    }

    const lignes = await connection.getRepository(LigneAchat).find({
      where: {
        achatId,
        entrepriseId,
      },
    });

    return {
      ...achat,
      lignes,
    };
  }

  // Crée un achat avec ses lignes.
  async create(entrepriseId: string, dto: CreateAchatDto) {
    const connection = await this.getTenantConnection(entrepriseId);

    return connection.transaction(async (manager) => {
      const achatRepository = manager.getRepository(Achat);
      const ligneRepository = manager.getRepository(LigneAchat);
      const fournisseurRepository = manager.getRepository(Fournisseur);
      const productRepository = manager.getRepository(Product);

      const fournisseur = await fournisseurRepository.findOne({
        where: {
          id: dto.fournisseurId,
          entrepriseId,
          estActif: true,
        },
      });

      if (!fournisseur) {
        throw new NotFoundException(
          'Fournisseur introuvable ou inactif.',
        );
      }

      const achatExistant = await achatRepository.findOne({
        where: {
          reference: dto.reference,
          entrepriseId,
        },
      });

      if (achatExistant) {
        throw new ConflictException(
          'Cette référence d’achat existe déjà.',
        );
      }

      const productIds = dto.lignes.map((ligne) => ligne.productId);

      if (new Set(productIds).size !== productIds.length) {
        throw new BadRequestException(
          'Un même produit ne peut pas apparaître plusieurs fois dans un achat.',
        );
      }

      let montantTotal = 0;

      const lignesPreparees = [];

      for (const ligne of dto.lignes) {
        const product = await productRepository.findOne({
          where: {
            id: ligne.productId,
            entrepriseId,
            isActive: true,
          },
        });

        if (!product) {
          throw new NotFoundException(
            `Produit introuvable ou inactif : ${ligne.productId}`,
          );
        }

        const sousTotal = Number(
          (ligne.quantite * ligne.prixUnitaire).toFixed(2),
        );

        montantTotal += sousTotal;

        lignesPreparees.push({
          productId: ligne.productId,
          quantite: ligne.quantite,
          prixUnitaire: ligne.prixUnitaire,
          sousTotal,
          entrepriseId,
        });
      }

      montantTotal = Number(montantTotal.toFixed(2));

      const achat = achatRepository.create({
        fournisseurId: dto.fournisseurId,
        reference: dto.reference,
        dateAchat: new Date(dto.dateAchat),
        montantTotal,
        statut: StatutAchat.EN_ATTENTE,
        entrepriseId,
      });

      const achatEnregistre = await achatRepository.save(achat);

      const lignes = lignesPreparees.map((ligne) =>
        ligneRepository.create({
          ...ligne,
          achatId: achatEnregistre.id,
        }),
      );

      await ligneRepository.save(lignes);

      return {
        message: 'Achat créé avec succès.',
        achat: {
          ...achatEnregistre,
          lignes,
        },
      };
    });
  }

  // Réceptionne un achat et met à jour le stock.
  async receive(entrepriseId: string, achatId: string) {
    const connection = await this.getTenantConnection(entrepriseId);

    return connection.transaction(async (manager) => {
      const achatRepository = manager.getRepository(Achat);
      const ligneRepository = manager.getRepository(LigneAchat);
      const productRepository = manager.getRepository(Product);
      const stockRepository = manager.getRepository(Stock);
      const mouvementRepository = manager.getRepository(MouvementStock);

      const achat = await achatRepository.findOne({
        where: {
          id: achatId,
          entrepriseId,
        },
        lock: { mode: 'pessimistic_write' },
      });

      if (!achat) {
        throw new NotFoundException('Achat introuvable.');
      }

      if (achat.statut !== StatutAchat.EN_ATTENTE) {
        throw new ConflictException(
          'Seul un achat en attente peut être réceptionné.',
        );
      }

      const lignes = await ligneRepository.find({
        where: {
          achatId,
          entrepriseId,
        },
      });

      if (lignes.length === 0) {
        throw new BadRequestException(
          'Cet achat ne contient aucune ligne.',
        );
      }

      for (const ligne of lignes) {
        const product = await productRepository.findOne({
          where: {
            id: ligne.productId,
            entrepriseId,
            isActive: true,
          },
        });

        if (!product) {
          throw new ConflictException(
            `Le produit ${ligne.productId} est introuvable ou inactif.`,
          );
        }

        let stock = await stockRepository.findOne({
          where: {
            productId: ligne.productId,
            entrepriseId,
          },
          lock: { mode: 'pessimistic_write' },
        });

        if (!stock) {
          stock = stockRepository.create({
            productId: ligne.productId,
            quantite: 0,
            seuilAlerte: 0,
            entrepriseId,
          });

          stock = await stockRepository.save(stock);
        }

        const ancienneQuantite = stock.quantite;
        const nouvelleQuantite =
          ancienneQuantite + ligne.quantite;

        stock.quantite = nouvelleQuantite;

        await stockRepository.save(stock);

        const mouvement = mouvementRepository.create({
          stockId: stock.id,
          type: 'ENTREE',
          quantite: ligne.quantite,
          ancienneQuantite,
          nouvelleQuantite,
          motif: `Réception de l'achat ${achat.reference}`,
          entrepriseId,
        });

        await mouvementRepository.save(mouvement);
      }

      achat.statut = StatutAchat.RECU;

      const achatModifie = await achatRepository.save(achat);

      return {
        message: 'Achat réceptionné avec succès.',
        achat: achatModifie,
      };
    });
  }

  // Annule un achat qui n'a pas encore été réceptionné.
  async cancel(entrepriseId: string, achatId: string) {
    const connection = await this.getTenantConnection(entrepriseId);

    return connection.transaction(async (manager) => {
      const achatRepository = manager.getRepository(Achat);

      const achat = await achatRepository.findOne({
        where: {
          id: achatId,
          entrepriseId,
        },
        lock: { mode: 'pessimistic_write' },
      });

      if (!achat) {
        throw new NotFoundException('Achat introuvable.');
      }

      if (achat.statut !== StatutAchat.EN_ATTENTE) {
        throw new ConflictException(
          'Seul un achat en attente peut être annulé.',
        );
      }

      achat.statut = StatutAchat.ANNULE;

      await achatRepository.save(achat);

      return {
        message: 'Achat annulé avec succès.',
      };
    });
  }
}