
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { CompaniesModule } from './companies/companies.module';
import { RolesModule } from './roles/roles.module';
import { DatabaseModule } from './database/database.module';

@Module({
  imports: [
    // Charge et valide les variables d'environnement.
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',

      validate: (variables) => {
        const variablesObligatoires = [
          'DB_HOST',
          'DB_USERNAME',
          'CENTRAL_DB_DATABASE',
          'JWT_SECRET',
        ];

        for (const nomVariable of variablesObligatoires) {
          if (!variables[nomVariable]) {
            throw new Error(
              `La variable ${nomVariable} est absente du fichier .env`,
            );
          }
        }

        if (variables.JWT_SECRET.length < 64) {
          throw new Error(
            'La clé JWT_SECRET doit contenir au moins 64 caractères.',
          );
        }

        return variables;
      },
    }),

    // Configure la connexion à la base centrale.
    TypeOrmModule.forRootAsync({
      name: 'central',
      imports: [ConfigModule],
      inject: [ConfigService],

      useFactory: (config: ConfigService) => ({
        type: 'mysql' as const,
        host: config.getOrThrow<string>('DB_HOST'),
        port: Number(config.get<string>('DB_PORT', '3306')),
        username: config.getOrThrow<string>('DB_USERNAME'),
        password: config.get<string>('DB_PASSWORD', ''),
        database: config.getOrThrow<string>('CENTRAL_DB_DATABASE'),
        autoLoadEntities: true,
        synchronize: false,
      }),
    }),

    DatabaseModule,

    AuthModule,
    UsersModule,
    CompaniesModule,
    RolesModule,
  ],
})
export class AppModule {}

