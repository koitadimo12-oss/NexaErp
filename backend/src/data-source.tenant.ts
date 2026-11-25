import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
import { join } from 'path';

// Charge les variables d'environnement.
dotenv.config();

// Configuration de référence pour les migrations Tenant.
export default new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD || '',

  // Base de référence utilisée pour préparer le schéma.
  database: process.env.TENANT_MIGRATION_DATABASE || 'nexaerp_template',

  // Charge toutes les entités propres aux entreprises.
  entities: [
    join(__dirname, 'users', '*.entity{.ts,.js}'),
    join(__dirname, 'roles', '*.entity{.ts,.js}'),
    join(__dirname, 'clients', '*.entity{.ts,.js}'),
    join(__dirname, 'fournisseurs', '*.entity{.ts,.js}'),
    join(__dirname, 'categories', 'entities', '*.entity{.ts,.js}'),
    join(__dirname, 'products', 'entities', '*.entity{.ts,.js}'),
    join(__dirname, 'stock', 'entities', '*.entity{.ts,.js}'),
    join(__dirname, 'ventes', 'entities', '*.entity{.ts,.js}'),
    join(__dirname, 'achats', 'entities', '*.entity{.ts,.js}'),
  ],

  // Charge uniquement les migrations Tenant.
  migrations: [
    join(__dirname, 'migrations', 'tenant', '*{.ts,.js}'),
  ],

  migrationsTableName: 'migrations_tenant',

  synchronize: false,
});