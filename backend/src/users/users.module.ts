import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { CompaniesModule } from '../companies/companies.module';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { SubscriptionsModule } from '../subscriptions/subscriptions.module';
// Le module Users gère les utilisateurs au sein de chaque base tenant.
// Il s'appuie sur CompaniesModule pour résoudre la base de données tenant.
@Module({
  imports: [AuthModule, CompaniesModule, SubscriptionsModule],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
