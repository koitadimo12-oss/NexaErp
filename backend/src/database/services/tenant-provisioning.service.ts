import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { randomUUID } from 'crypto';

import { TenantConnectionService } from '../tenant-connection.service';

@Injectable()
export class TenantProvisioningService {
  private readonly logger = new Logger(TenantProvisioningService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly tenantConnectionService: TenantConnectionService,
  ) {}

  // Génère un nom de base sécurisé et unique.
  private genererNomBase(slug: string): string {
    const slugSecurise = slug
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, '_')
      .slice(0, 30);

    const identifiantUnique = randomUUID()
      .replace(/-/g, '')
      .slice(0, 8);

    return `nexaerp_${slugSecurise}_${identifiantUnique}`;
  }

  // Vérifie le nom de la base avant toute opération SQL.
  private verifierNomBase(databaseName: string): void {
    if (
      !/^nexaerp_[a-z0-9_]+_[a-f0-9]{8}$/.test(databaseName) ||
      databaseName.length > 64
    ) {
      throw new Error('Nom de base de données invalide.');
    }
  }

  // Crée une connexion administrative temporaire.
  private creerConnexionAdmin(): DataSource {
    return new DataSource({
      type: 'mysql',
      host: this.configService.getOrThrow<string>('DB_HOST'),
      port: Number(this.configService.get<string>('DB_PORT', '3306')),
      username: this.configService.getOrThrow<string>('DB_USERNAME'),
      password: this.configService.get<string>('DB_PASSWORD', ''),
    });
  }

  // Crée une base MySQL indépendante pour une entreprise.
  private async creerBaseEntreprise(
    databaseName: string,
  ): Promise<void> {
    this.verifierNomBase(databaseName);

    const connexionAdmin = this.creerConnexionAdmin();

    try {
      await connexionAdmin.initialize();

      await connexionAdmin.query(
        `CREATE DATABASE \`${databaseName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
      );
    } finally {
      if (connexionAdmin.isInitialized) {
        await connexionAdmin.destroy();
      }
    }
  }

  // Supprime une base créée en cas d'échec.
  async supprimerBaseEntreprise(databaseName: string): Promise<void> {
    this.verifierNomBase(databaseName);

    // Ferme d'abord la connexion tenant.
    await this.tenantConnectionService.closeConnection(databaseName);

    const connexionAdmin = this.creerConnexionAdmin();

    try {
      await connexionAdmin.initialize();

      await connexionAdmin.query(
        `DROP DATABASE IF EXISTS \`${databaseName}\``,
      );

      this.logger.log(`Base tenant supprimée : ${databaseName}`);
    } finally {
      if (connexionAdmin.isInitialized) {
        await connexionAdmin.destroy();
      }
    }
  }

  // Prépare complètement la base de données d'une entreprise.
  async provisionnerBaseEntreprise(slug: string): Promise<string> {
    const databaseName = this.genererNomBase(slug);

    try {
      await this.creerBaseEntreprise(databaseName);

      const connection =
        await this.tenantConnectionService.getConnection(databaseName);

      const migrationsExecutees = await connection.runMigrations();

this.logger.log(
  `Migrations exécutées : ${migrationsExecutees.map((migration) => migration.name).join(', ')}`,
);

this.logger.log(`Base tenant préparée : ${databaseName}`);

      return databaseName;
    } catch (error) {
      // Nettoie la base si sa préparation échoue.
      try {
        await this.supprimerBaseEntreprise(databaseName);
      } catch (cleanupError) {
        this.logger.error(
          `Échec du nettoyage de la base : ${databaseName}`,
        );
      }

      throw new InternalServerErrorException(
        'Impossible de préparer la base de données de l’entreprise.',
      );
    }
  }
}