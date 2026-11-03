import { Module } from '@nestjs/common';

import { CompaniesModule } from '../companies/companies.module';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';

// Le module Users gère les utilisateurs au sein de chaque base tenant.
// Il s'appuie sur CompaniesModule pour résoudre la base de données tenant.
@Module({
  imports: [CompaniesModule],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
