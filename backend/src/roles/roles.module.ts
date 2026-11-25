import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Company } from '../companies/company.entity';
import { AuthModule } from '../auth/auth.module';

import { RolesService } from './roles.service';
import { RolesController } from './roles.controller';

@Module({
  imports: [
    AuthModule,
    TypeOrmModule.forFeature([Company], 'central'),
  ],
  controllers: [RolesController],
  providers: [RolesService],
  exports: [RolesService],
})
export class RolesModule {}