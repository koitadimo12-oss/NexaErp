import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { StockController } from './stock.controller';
import { StockService } from './stock.service';
import { DatabaseModule } from '../database/database.module';
import { Company } from '../companies/company.entity';

@Module({
  imports: [
    DatabaseModule,
    TypeOrmModule.forFeature([Company], 'central'),
  ],
  controllers: [StockController],
  providers: [StockService],
})
export class StockModule {}