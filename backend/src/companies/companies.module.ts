import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuthModule } from '../auth/auth.module';
import { PlatformAuthModule } from '../platform-auth/platform-auth.module';

import { Company } from './company.entity';
import { KycDocument } from './kyc-document.entity';
import { Payment } from '../payments/payement.entity';

import { CompaniesController } from './companies.controller';
import { CompaniesService } from './companies.service';
import { KycService } from './kyc/kyc.service';

import { CompaniesAdminController } from './admin/companies-admin.controller';
import { CompaniesAdminService } from './admin/companies-admin.service';

@Module({
  imports: [
    TypeOrmModule.forFeature(
      [Company, KycDocument, Payment],
      'central',
    ),
    AuthModule,
    PlatformAuthModule,
  ],

  controllers: [
    CompaniesController,
    CompaniesAdminController,
  ],

  providers: [
    CompaniesService,
    KycService,
    CompaniesAdminService,
  ],

  exports: [
    CompaniesService,
    KycService,
    TypeOrmModule,
  ],
})
export class CompaniesModule {}