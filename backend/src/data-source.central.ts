
import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
import { join } from 'path';

// Charge les variables d'environnement.
dotenv.config();

// Configuration des migrations de la base centrale.
export default new DataSource({
  type: 'mysql',

  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD || '',
  database: process.env.CENTRAL_DB_DATABASE,

  // Seules les entités centrales sont enregistrées ici.
  entities: [
    join(__dirname, 'companies', '*.entity{.ts,.js}'),
  ],

  // Charge uniquement les migrations centrales.
  migrations: [
    join(__dirname, 'migrations', 'central', '*{.ts,.js}'),
  ],

  migrationsTableName: 'migrations_central',

  synchronize: false,
});

