import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Company } from '../companies/company.entity';

import { AchatsController } from './achat.controller';
import { AchatsService } from './achat.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Company], 'central'),
  ],
  controllers: [AchatsController],
  providers: [AchatsService],
})
export class AchatsModule {}