import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
import { join } from 'path';

// Charge les variables d'environnement.
dotenv.config();

// Configuration de la base de données centrale.
export default new DataSource({
  type: 'mysql',

  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD || '',
  database: process.env.CENTRAL_DB_DATABASE,

  // Charge les entités centrales.
  entities: [
    join(__dirname, 'companies', '*.entity{.ts,.js}'),
    join(__dirname, 'platform-auth', '*.entity{.ts,.js}'),
    join(__dirname, 'payments', '*.entity{.ts,.js}'),
  ],

  // Charge uniquement les migrations centrales.
  migrations: [
    join(__dirname, 'migrations', 'central', '*{.ts,.js}'),
  ],

  migrationsTableName: 'migrations_central',

  synchronize: false,
});