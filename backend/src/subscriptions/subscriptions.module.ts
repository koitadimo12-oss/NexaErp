import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Company } from '../companies/company.entity';
import { SubscriptionGuard } from './guards/subscription.guard';

@Module({
  imports: [
    TypeOrmModule.forFeature([Company], 'central'),
  ],
  providers: [SubscriptionGuard],
  exports: [SubscriptionGuard],
})
export class SubscriptionsModule {}