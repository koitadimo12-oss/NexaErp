import {
  Injectable,
  OnModuleDestroy,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';

import { Client } from '../clients/client.entity';
import { User } from '../users/user.entity';
import { Role } from '../roles/role.entity';
import { Fournisseur } from '../fournisseurs/fournisseur.entity';
import { Category } from '../categories/entities/category.entity';
import { Stock } from '../stock/entities/stock.entity';
import { MouvementStock } from '../stock/entities/mouvement-stock.entity';
import { Product } from '../products/entities/product.entity';
import { Vente } from '../ventes/entities/vente.entity';
import { LigneVente } from '../ventes/entities/ligne-vente.entity';

// Import direct des migrations tenant.
import { InitialTenantSchema1793653633437 } from '../migrations/tenant/1793653633437-InitialTenantSchema';
import { CreateClients1795000000000 } from '../migrations/tenant/1795000000000-CreateClients';
import { CreateFournisseurs1795030000000 } from '../migrations/tenant/1795030000000-CreateFournisseurs';
import { CreateCategories1763774880000 } from '../migrations/tenant/CreateCategories';
import { CreateProducts1763931600000 } from '../migrations/tenant/CreateProducts';
import { CreateVentes1764000000000 } from '../migrations/tenant/CreateVentes';
import { CreateStocks1764100000000 } from '../migrations/tenant/CreateStocks';
import { CreateMouvementsStock1764200000000 } from '../migrations/tenant/CreateMouvementsStock';
import { CreateIdempotencyKeys1796140000000 } from '../migrations/tenant/CreateIdempotencyKeys';
import { IdempotencyKey } from './entities/idempotency-key.entity';
import { CreateAchats1795560000000 } from '../migrations/tenant/1795560000000-CreateAchats';
import { Achat } from '../achats/entities/achat.entity';
import { LigneAchat } from '../achats/entities/ligne-achat.entity';

@Injectable()
export class TenantConnectionService implements OnModuleDestroy {
  private readonly logger = new Logger(TenantConnectionService.name);

  private readonly connections = new Map<string, Promise<DataSource>>();

  constructor(private readonly configService: ConfigService) {}

  // Récupère une connexion existante ou en crée une nouvelle.
  async getConnection(databaseName: string): Promise<DataSource> {
    if (
      !/^[a-zA-Z0-9_]+$/.test(databaseName) ||
      databaseName.length > 64
    ) {
      throw new Error('Nom de base de données invalide.');
    }

    const existingConnection = this.connections.get(databaseName);

    if (existingConnection) {
      return existingConnection;
    }

    const connectionPromise = this.createConnection(databaseName);

    this.connections.set(databaseName, connectionPromise);

    try {
      return await connectionPromise;
    } catch (error) {
      this.connections.delete(databaseName);
      throw error;
    }
  }

  // Initialise une connexion indépendante pour une entreprise.
  private async createConnection(
    databaseName: string,
  ): Promise<DataSource> {
    const connection = new DataSource({
      type: 'mysql',
      host: this.configService.getOrThrow<string>('DB_HOST'),
      port: Number(this.configService.get<string>('DB_PORT', '3306')),
      username: this.configService.getOrThrow<string>('DB_USERNAME'),
      password: this.configService.get<string>('DB_PASSWORD', ''),
      database: databaseName,

      entities: [
        User,
        Role,
        Client,
        Fournisseur,
        Category,
        Product,
        Vente,
        LigneVente,
        Achat,
        LigneAchat,
        Stock,
        MouvementStock,
        IdempotencyKey,
      ],

      // Les migrations sont chargées directement par leurs classes.
   migrations: [
  InitialTenantSchema1793653633437,
  CreateClients1795000000000,
  CreateFournisseurs1795030000000,
  CreateAchats1795560000000,
  CreateCategories1763774880000,
  CreateProducts1763931600000,
  CreateVentes1764000000000,
  CreateStocks1764100000000,
  CreateMouvementsStock1764200000000,
  CreateIdempotencyKeys1796140000000,
],

      migrationsTableName: 'migrations_tenant',
      synchronize: false,
      migrationsRun: false,

      extra: {
        connectionLimit: 5,
      },
    });

    try {
      await connection.initialize();

      this.logger.log(
        `Migrations détectées pour ${databaseName} : ${
          connection.migrations.map((migration) => migration.name).join(', ') ||
          'Aucune'
        }`,
      );

      return connection;
    } catch (error) {
      if (connection.isInitialized) {
        await connection.destroy();
      }

      this.logger.error(
        `Échec de connexion à la base tenant : ${databaseName}`,
        error instanceof Error ? error.stack : String(error),
      );

      throw new InternalServerErrorException(
        "Impossible de se connecter à la base de données de l'entreprise.",
      );
    }
  }

  // Ferme et retire une connexion précise du cache.
  async closeConnection(databaseName: string): Promise<void> {
    const connectionPromise = this.connections.get(databaseName);

    if (!connectionPromise) {
      return;
    }

    this.connections.delete(databaseName);

    const connection = await connectionPromise;

    if (connection.isInitialized) {
      await connection.destroy();
    }
  }

  // Ferme toutes les connexions à l'arrêt du serveur.
  async onModuleDestroy(): Promise<void> {
    const results = await Promise.allSettled(this.connections.values());

    for (const result of results) {
      if (
        result.status === 'fulfilled' &&
        result.value.isInitialized
      ) {
        await result.value.destroy();
      }
    }

    this.connections.clear();
  }
}