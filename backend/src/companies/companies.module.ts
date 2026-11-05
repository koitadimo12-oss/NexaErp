
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Company } from './company.entity';
import { KycDocument } from './kyc-document.entity';

import { CompaniesController } from './companies.controller';
import { CompaniesService } from './companies.service';
import { KycService } from './kyc/kyc.service';

@Module({
  imports: [
    TypeOrmModule.forFeature(
      [Company, KycDocument],
      'central',
    ),
  ],
  controllers: [CompaniesController],
  providers: [CompaniesService, KycService],
  exports: [
    CompaniesService,
    KycService,
    TypeOrmModule,
  ],
})
export class CompaniesModule {}
