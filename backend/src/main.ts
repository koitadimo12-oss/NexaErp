import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';

import { AppModule } from './app.module';

async function bootstrap() {
  // Initialise l'application NestJS.
  const app = await NestFactory.create(AppModule);

  // Vérifie automatiquement les données reçues par l'API.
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