import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { VentesService } from './vente.service';
import { VentesController } from './vente.controller';
import { DatabaseModule } from '../database/database.module';
import { Company } from '../companies/company.entity';

@Module({
  imports: [
    DatabaseModule,
    TypeOrmModule.forFeature([Company], 'central'),
  ],
  controllers: [VentesController],
  providers: [VentesService],
})
export class VentesModule {}