import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';

import { AuthModule } from './auth/auth.module';
import { PlatformAuthModule } from './platform-auth/platform-auth.module';
import { UsersModule } from './users/users.module';
import { CompaniesModule } from './companies/companies.module';
import { RolesModule } from './roles/roles.module';
import { DatabaseModule } from './database/database.module';
import { SubscriptionsModule } from './subscriptions/subscriptions.module';
import { MailModule } from './mail/mail.module';

import { ClientsModule } from './clients/clients.module';
import { FournisseursModule } from './fournisseurs/fournisseurs.module';
import { CategoriesModule } from './categories/categories.module';
import { ProductsModule } from './products/product.module';
import { VentesModule } from './ventes/vente.module';
import { StockModule } from './stock/stock.module';
import { AchatsModule } from './achats/achat.module';
import { PaymentsModule } from './payments/payements.module';

@Module({
  imports: [
    // Configuration globale et validation des variables d'environnement.
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',

      validate: (variables) => {
        const variablesObligatoires = [
          'DB_HOST',
          'DB_USERNAME',
          'CENTRAL_DB_DATABASE',
          'JWT_SECRET',
          'PLATFORM_JWT_SECRET',
        ];

        for (const nomVariable of variablesObligatoires) {
          if (!variables[nomVariable]) {
            throw new Error(
              `La variable ${nomVariable} est absente du fichier .env`,
            );
          }
        }

        // Vérification des clés JWT.
        if (variables.JWT_SECRET.length < 64) {
          throw new Error(
            'La clé JWT_SECRET doit contenir au moins 64 caractères.',
          );
        }

        if (variables.PLATFORM_JWT_SECRET.length < 64) {
          throw new Error(
            'La clé PLATFORM_JWT_SECRET doit contenir au moins 64 caractères.',
          );
        }

        if (
          variables.JWT_SECRET === variables.PLATFORM_JWT_SECRET
        ) {
          throw new Error(
            'Les clés JWT des entreprises et de la plateforme doivent être différentes.',
          );
        }

        return variables;
      },
    }),

    // Limitation des requêtes abusives.
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 100,
      },
    ]),

    // Connexion à la base de données centrale.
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

    // Modules principaux.
    DatabaseModule,
    SubscriptionsModule,
    MailModule,

    // Authentification.
    AuthModule,
    PlatformAuthModule,

    // Gestion des utilisateurs et entreprises.
    UsersModule,
    CompaniesModule,
    RolesModule,

    // Modules ERP.
    ClientsModule,
    FournisseursModule,
    CategoriesModule,
    ProductsModule,
    VentesModule,
    StockModule,
    AchatsModule,
    PaymentsModule,
  ],

  // Activation globale de la limitation des requêtes.
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}