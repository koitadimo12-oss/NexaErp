import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Company } from './company.entity';

@Module({
  imports: [
    // Enregistre l'entité Company dans la base de données centrale.
    TypeOrmModule.forFeature([Company], 'central'),
  ],

  // Exporte TypeORM pour permettre aux autres modules d'accéder à Company.
  exports: [TypeOrmModule],
})
export class CompaniesModule {}