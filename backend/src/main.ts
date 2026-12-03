import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';

import { AppModule } from './app.module';

async function bootstrap() {
  // Initialise l'application NestJS.
  const app = await NestFactory.create(AppModule, {
    rawBody: true,
  });

  // Active les protections HTTP.
  app.use(helmet());

  // Définit les origines autorisées à appeler l'API.
  const corsOrigins = (process.env.CORS_ORIGINS ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (corsOrigins.length === 0) {
    throw new Error(
      'CORS_ORIGINS doit contenir au moins une origine autorisée.',
    );
  }

  app.enableCors({
    origin: corsOrigins,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'Idempotency-Key',
    ],
    credentials: false,
  });

  // Valide automatiquement les données reçues par l'API.
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
      validationError: {
        target: false,
        value: false,
      },
    }),
  );

  // Démarre le serveur sur le port défini dans .env.
  const port = process.env.PORT ?? 3000;

  await app.listen(port);

  console.log(`NexaERP démarré sur http://localhost:${port}`);
}

bootstrap();