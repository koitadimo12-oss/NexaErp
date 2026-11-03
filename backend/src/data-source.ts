
import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
import { join } from 'path';

// Charge les variables du fichier .env.
dotenv.config();

// Configuration de la connexion MySQL et des migrations.
export default new DataSource({
  type: 'mysql',

  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,

  // Entités du projet.
  entities: [
    join(__dirname, 'users', '*.entity{.ts,.js}'),
    join(__dirname, 'companies', '*.entity{.ts,.js}'),
    join(__dirname, 'roles', '*.entity{.ts,.js}'),
  ],

  // Emplacement des migrations.
  migrations: [join(__dirname, 'migrations', '*{.ts,.js}')],

  synchronize: false,
});

