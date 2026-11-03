import {
  Injectable,
  OnModuleDestroy,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { join } from 'path';

import { User } from '../users/user.entity';
import { Role } from '../roles/role.entity';

@Injectable()
export class TenantConnectionService implements OnModuleDestroy {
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
      entities: [User, Role],
      migrations: [
        join(__dirname, '..', 'migrations', 'tenant', '*{.ts,.js}'),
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
      return connection;
    } catch (error) {
      if (connection.isInitialized) {
        await connection.destroy();
      }

      throw new InternalServerErrorException(
        'Impossible de se connecter à la base de données de l’entreprise.',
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