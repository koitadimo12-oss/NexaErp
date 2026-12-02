import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';

import { randomUUID, createHash } from 'crypto';
import { In } from 'typeorm';

import { TenantConnectionService } from '../database/tenant-connection.service';
import { Client } from '../clients/client.entity';
import { Product } from '../products/entities/product.entity';
import { Vente } from './entities/vente.entity';
import { LigneVente } from './entities/ligne-vente.entity';
import { CreateVenteDto } from './dto/create-vente.dto';
import { Stock } from '../stock/entities/stock.entity';
import { MouvementStock } from '../stock/entities/mouvement-stock.entity';
import { IdempotencyKey } from '../database/entities/idempotency-key.entity';
@Injectable()
export class VentesService {
  constructor(
    private readonly tenantConnectionService: TenantConnectionService,
  ) {}

  // Convertit un montant en centimes pour éviter les erreurs décimales.
  private toCents(montant: number): number {
    if (!Number.isFinite(montant) || montant < 0) {
      throw new BadRequestException('Montant invalide.');
    }

    return Math.round(montant * 100);
  }

  // Vérifie que le montant respecte la capacité de la colonne SQL.
  private validateTotal(totalEnCentimes: number) {
    if (
      !Number.isSafeInteger(totalEnCentimes) ||
      totalEnCentimes > 9999999999
    ) {
      throw new BadRequestException(
        'Le montant total de la vente est trop élevé.',
      );
    }
  }

  // Crée une vente et retire les quantités du stock.
   // Crée une vente en empêchant les doublons.
  async create(
    databaseName: string,
    entrepriseId: string,
    dto: CreateVenteDto,
    idempotencyKey: string,
  ) {
    if (!idempotencyKey || !idempotencyKey.trim()) {
      throw new BadRequestException(
        'La clé Idempotency-Key est obligatoire.',
      );
    }

    const key = idempotencyKey.trim();

    if (key.length > 255) {
      throw new BadRequestException(
        'La clé Idempotency-Key ne doit pas dépasser 255 caractères.',
      );
    }

    const connection =
      await this.tenantConnectionService.getConnection(databaseName);

    // Calcule une empreinte des données envoyées.
    const requestHash = createHash('sha256')
      .update(JSON.stringify(dto))
      .digest('hex');

    const method = 'POST';
    const endpoint = '/ventes';

    try {
      return await connection.transaction(async (manager) => {
        const idempotencyRepository =
          manager.getRepository(IdempotencyKey);

        // Réserve la clé dans la même transaction que la vente.
        const idempotencyRecord = idempotencyRepository.create({
          id: randomUUID(),
          key,
          method,
          endpoint,
          requestHash,
          responseStatus: null,
          responseBody: null,
          status: 'PROCESSING',
        });

        await idempotencyRepository.save(idempotencyRecord);

        const clientRepository = manager.getRepository(Client);
        const productRepository = manager.getRepository(Product);
        const venteRepository = manager.getRepository(Vente);
        const ligneVenteRepository = manager.getRepository(LigneVente);
        const stockRepository = manager.getRepository(Stock);
        const mouvementRepository = manager.getRepository(MouvementStock);

        const client = await clientRepository.findOne({
          where: {
            id: dto.clientId,
            entrepriseId,
            estActif: true,
          },
        });

        if (!client) {
          throw new NotFoundException('Client introuvable ou inactif.');
        }

        if (!dto.lignes || dto.lignes.length === 0) {
          throw new BadRequestException(
            'Une vente doit contenir au moins un produit.',
          );
        }

        const vente = venteRepository.create({
          reference: `VTE-${Date.now()}-${randomUUID().slice(0, 8)}`,
          clientId: client.id,
          montantTotal: 0,
          statut: 'EN_ATTENTE',
          notes: dto.notes ?? undefined,
          entrepriseId,
        });

        const venteEnregistree = await venteRepository.save(vente);

        let montantTotalCentimes = 0;
        const lignes: LigneVente[] = [];

        for (const ligneDto of dto.lignes) {
          if (
            !Number.isInteger(ligneDto.quantite) ||
            ligneDto.quantite <= 0
          ) {
            throw new BadRequestException(
              'La quantité vendue doit être un entier supérieur à zéro.',
            );
          }

          const product = await productRepository.findOne({
            where: {
              id: ligneDto.productId,
              entrepriseId,
              isActive: true,
            },
          });

          if (!product) {
            throw new NotFoundException(
              `Produit introuvable ou inactif : ${ligneDto.productId}`,
            );
          }

          const stock = await stockRepository.findOne({
            where: {
              productId: product.id,
              entrepriseId,
            },
            lock: { mode: 'pessimistic_write' },
          });

          if (!stock) {
            throw new BadRequestException(
              `Aucun stock enregistré pour le produit : ${product.nom}`,
            );
          }

          if (stock.quantite < ligneDto.quantite) {
            throw new BadRequestException(
              `Stock insuffisant pour ${product.nom}. Disponible : ${stock.quantite}, demandé : ${ligneDto.quantite}.`,
            );
          }

          const prixUnitaireCentimes = this.toCents(
            Number(product.prixVente),
          );

          const totalLigneCentimes =
            prixUnitaireCentimes * ligneDto.quantite;

          if (!Number.isSafeInteger(totalLigneCentimes)) {
            throw new BadRequestException(
              `Montant invalide pour le produit ${product.nom}.`,
            );
          }

          montantTotalCentimes += totalLigneCentimes;

          this.validateTotal(montantTotalCentimes);

          // Retire les quantités du stock.
          const ancienneQuantite = stock.quantite;
          stock.quantite -= ligneDto.quantite;

          await stockRepository.save(stock);

          // Enregistre le mouvement de sortie.
          const mouvement = mouvementRepository.create({
            stockId: stock.id,
            type: 'SORTIE',
            quantite: ligneDto.quantite,
            ancienneQuantite,
            nouvelleQuantite: stock.quantite,
            motif: `Vente ${venteEnregistree.reference}`,
            entrepriseId,
          });

          await mouvementRepository.save(mouvement);

          // Prépare la ligne de vente.
          const ligne = ligneVenteRepository.create({
            venteId: venteEnregistree.id,
            productId: product.id,
            quantite: ligneDto.quantite,
            prixUnitaire: prixUnitaireCentimes / 100,
            totalLigne: totalLigneCentimes / 100,
          });

          lignes.push(ligne);
        }

        await ligneVenteRepository.save(lignes);

        venteEnregistree.montantTotal =
          montantTotalCentimes / 100;

        await venteRepository.save(venteEnregistree);

        const resultat = {
          ...venteEnregistree,
          lignes,
        };

        // Enregistre le résultat à retourner en cas de répétition.
        idempotencyRecord.responseStatus = 201;
        idempotencyRecord.responseBody =
          resultat as unknown as Record<string, unknown>;
        idempotencyRecord.status = 'COMPLETED';

        await idempotencyRepository.save(idempotencyRecord);

        return resultat;
      });
    } catch (error) {
      // Une clé déjà utilisée provoque une violation de l'index unique.
      const dbError = error as {
        code?: string;
        errno?: number;
      };

      if (
        dbError.code !== 'ER_DUP_ENTRY' &&
        dbError.errno !== 1062
      ) {
        throw error;
      }

      // Récupère le résultat de la première requête.
      const existingRecord = await connection
        .getRepository(IdempotencyKey)
        .findOne({
          where: {
            key,
            method,
            endpoint,
          },
        });

      if (!existingRecord) {
        throw error;
      }

      // Une même clé ne peut pas représenter deux demandes différentes.
      if (existingRecord.requestHash !== requestHash) {
        throw new ConflictException(
          'Cette clé Idempotency-Key est déjà utilisée pour une autre demande.',
        );
      }

      if (
        existingRecord.status !== 'COMPLETED' ||
        !existingRecord.responseBody
      ) {
        throw new ConflictException(
          'Une demande utilisant cette clé est encore en cours.',
        );
      }

      return existingRecord.responseBody;
    }
  }

  // Récupère les ventes de l'entreprise.
  async findAll(databaseName: string, entrepriseId: string) {
    const connection =
      await this.tenantConnectionService.getConnection(databaseName);

    const venteRepository = connection.getRepository(Vente);
    const ligneVenteRepository = connection.getRepository(LigneVente);

    const ventes = await venteRepository.find({
      where: { entrepriseId },
      order: { createdAt: 'DESC' },
    });

    if (ventes.length === 0) {
      return [];
    }

    // Récupère toutes les lignes en une seule requête.
    const lignes = await ligneVenteRepository.find({
      where: {
        venteId: In(ventes.map((vente) => vente.id)),
      },
    });

    const lignesParVente = new Map<string, LigneVente[]>();

    for (const ligne of lignes) {
      const lignesExistantes = lignesParVente.get(ligne.venteId) ?? [];

      lignesExistantes.push(ligne);

      lignesParVente.set(ligne.venteId, lignesExistantes);
    }

    return ventes.map((vente) => ({
      ...vente,
      lignes: lignesParVente.get(vente.id) ?? [],
    }));
  }

  // Récupère une vente précise de l'entreprise.
  async findOne(
    databaseName: string,
    entrepriseId: string,
    venteId: string,
  ) {
    const connection =
      await this.tenantConnectionService.getConnection(databaseName);

    const venteRepository = connection.getRepository(Vente);
    const ligneVenteRepository = connection.getRepository(LigneVente);

    const vente = await venteRepository.findOne({
      where: {
        id: venteId,
        entrepriseId,
      },
    });

    if (!vente) {
      throw new NotFoundException('Vente introuvable.');
    }

    const lignes = await ligneVenteRepository.find({
      where: { venteId: vente.id },
    });

    return {
      ...vente,
      lignes,
    };
  }

  // Annule une vente et restaure les quantités en stock.
  async cancel(
    databaseName: string,
    entrepriseId: string,
    venteId: string,
  ) {
    const connection =
      await this.tenantConnectionService.getConnection(databaseName);

    return connection.transaction(async (manager) => {
      const venteRepository = manager.getRepository(Vente);
      const ligneVenteRepository = manager.getRepository(LigneVente);
      const stockRepository = manager.getRepository(Stock);
      const mouvementRepository = manager.getRepository(MouvementStock);

      const vente = await venteRepository.findOne({
        where: {
          id: venteId,
          entrepriseId,
        },
        lock: { mode: 'pessimistic_write' },
      });

      if (!vente) {
        throw new NotFoundException('Vente introuvable.');
      }

      if (vente.statut === 'ANNULEE') {
        throw new BadRequestException(
          'Cette vente est déjà annulée.',
        );
      }

      if (
        vente.statut !== 'EN_ATTENTE' &&
        vente.statut !== 'VALIDEE'
      ) {
        throw new BadRequestException(
          'Le statut de cette vente ne permet pas son annulation.',
        );
      }

      const lignes = await ligneVenteRepository.find({
        where: { venteId: vente.id },
      });

      if (lignes.length === 0) {
        throw new BadRequestException(
          'Cette vente ne contient aucune ligne.',
        );
      }

      for (const ligne of lignes) {
        const stock = await stockRepository.findOne({
          where: {
            productId: ligne.productId,
            entrepriseId,
          },
          lock: { mode: 'pessimistic_write' },
        });

        if (!stock) {
          throw new BadRequestException(
            `Stock introuvable pour le produit ${ligne.productId}.`,
          );
        }

        const ancienneQuantite = stock.quantite;

        stock.quantite += ligne.quantite;

        await stockRepository.save(stock);

        const mouvement = mouvementRepository.create({
          stockId: stock.id,
          type: 'ENTREE',
          quantite: ligne.quantite,
          ancienneQuantite,
          nouvelleQuantite: stock.quantite,
          motif: `Annulation vente ${vente.reference}`,
          entrepriseId,
        });

        await mouvementRepository.save(mouvement);
      }

      vente.statut = 'ANNULEE';

      return venteRepository.save(vente);
    });
  }
}