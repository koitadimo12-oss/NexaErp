
import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { TenantConnectionService } from '../database/tenant-connection.service';
import { Stock } from './entities/stock.entity';
import { Product } from '../products/entities/product.entity';
import { CreateStockDto } from './dto/create-stock.dto';
import { MouvementStock } from './entities/mouvement-stock.entity';
import { CreateMouvementStockDto } from './dto/create-mouvement-stock.dto';

@Injectable()
export class StockService {
  constructor(
    private readonly tenantConnectionService: TenantConnectionService,
  ) {}

    // Crée le stock et enregistre son mouvement initial.
  async create(
    databaseName: string,
    entrepriseId: string,
    dto: CreateStockDto,
  ) {
    const connection =
      await this.tenantConnectionService.getConnection(databaseName);

    return connection.transaction(async (manager) => {
      const stockRepository = manager.getRepository(Stock);
      const productRepository = manager.getRepository(Product);
      const mouvementRepository = manager.getRepository(MouvementStock);

      const product = await productRepository.findOne({
        where: {
          id: dto.productId,
          entrepriseId,
          isActive: true,
        },
      });

      if (!product) {
        throw new NotFoundException('Produit introuvable.');
      }

      const stockExist = await stockRepository.findOne({
        where: {
          productId: dto.productId,
          entrepriseId,
        },
      });

      if (stockExist) {
        throw new ConflictException('Le stock de ce produit existe déjà.');
      }

      const stock = stockRepository.create({
        productId: dto.productId,
        quantite: dto.quantite,
        seuilAlerte: dto.seuilAlerte,
        entrepriseId,
      });

      const stockSaved = await stockRepository.save(stock);

      const mouvement = mouvementRepository.create({
        stockId: stockSaved.id,
        type: 'AJUSTEMENT',
        quantite: dto.quantite,
        ancienneQuantite: 0,
        nouvelleQuantite: dto.quantite,
        motif: 'Stock initial',
        entrepriseId,
      });

      await mouvementRepository.save(mouvement);

      return stockSaved;
    });
  }

  // Récupère tous les stocks de l'entreprise.
  async findAll(databaseName: string, entrepriseId: string) {
    const connection =
      await this.tenantConnectionService.getConnection(databaseName);

    return connection.getRepository(Stock).find({
      where: { entrepriseId },
      order: { createdAt: 'DESC' },
    });
  }

  // Récupère un stock précis.
  async findOne(
    databaseName: string,
    entrepriseId: string,
    stockId: string,
  ) {
    const connection =
      await this.tenantConnectionService.getConnection(databaseName);

    const stock = await connection.getRepository(Stock).findOne({
      where: {
        id: stockId,
        entrepriseId,
      },
    });

    if (!stock) {
      throw new NotFoundException('Stock introuvable.');
    }

    return stock;
  }

  // Récupère les stocks sous le seuil d'alerte.
  async findLowStock(databaseName: string, entrepriseId: string) {
    const connection =
      await this.tenantConnectionService.getConnection(databaseName);

    const stocks = await connection.getRepository(Stock).find({
      where: { entrepriseId },
    });

    return stocks.filter(
      (stock) => stock.quantite <= stock.seuilAlerte,
    );
  }

  // Enregistre une entrée, une sortie ou un ajustement de stock.
  async createMovement(
    databaseName: string,
    entrepriseId: string,
    stockId: string,
    dto: CreateMouvementStockDto,
  ) {
    const connection =
      await this.tenantConnectionService.getConnection(databaseName);

    return connection.transaction(async (manager) => {
      const stockRepository = manager.getRepository(Stock);
      const mouvementRepository = manager.getRepository(MouvementStock);

      const stock = await stockRepository.findOne({
        where: {
          id: stockId,
          entrepriseId,
        },
        lock: { mode: 'pessimistic_write' },
      });

      if (!stock) {
        throw new NotFoundException('Stock introuvable.');
      }

      const ancienneQuantite = stock.quantite;
      let nouvelleQuantite = ancienneQuantite;

      if (dto.type === 'ENTREE') {
        if (dto.quantite <= 0) {
          throw new ConflictException(
            'La quantité d’entrée doit être supérieure à zéro.',
          );
        }

        nouvelleQuantite += dto.quantite;
      }

      if (dto.type === 'SORTIE') {
        if (dto.quantite <= 0) {
          throw new ConflictException(
            'La quantité de sortie doit être supérieure à zéro.',
          );
        }

        if (dto.quantite > ancienneQuantite) {
          throw new ConflictException(
            'Stock insuffisant pour effectuer cette sortie.',
          );
        }

        nouvelleQuantite -= dto.quantite;
      }

      if (dto.type === 'AJUSTEMENT') {
        nouvelleQuantite = dto.quantite;
      }

      stock.quantite = nouvelleQuantite;

      await stockRepository.save(stock);

      const mouvement = mouvementRepository.create({
        stockId: stock.id,
        type: dto.type,
        quantite: Math.abs(nouvelleQuantite - ancienneQuantite),
        ancienneQuantite,
        nouvelleQuantite,
        motif: dto.motif ?? null,
        entrepriseId,
      });

      return mouvementRepository.save(mouvement);
    });
  }

  // Récupère l'historique des mouvements d'un stock.
  async findMovements(
    databaseName: string,
    entrepriseId: string,
    stockId: string,
  ) {
    const connection =
      await this.tenantConnectionService.getConnection(databaseName);

    const stock = await connection.getRepository(Stock).findOne({
      where: {
        id: stockId,
        entrepriseId,
      },
    });

    if (!stock) {
      throw new NotFoundException('Stock introuvable.');
    }

    return connection.getRepository(MouvementStock).find({
      where: {
        stockId,
        entrepriseId,
      },
      order: {
        createdAt: 'DESC',
      },
    });
  }
}
