import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { FournisseursController } from './fournisseurs.controller';
import { FournisseursService } from './fournisseurs.service';

import { Company } from '../companies/company.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Company], 'central'),
  ],
  controllers: [FournisseursController],
  providers: [FournisseursService],
})
export class FournisseursModule {}