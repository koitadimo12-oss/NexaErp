import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ClientsController } from './clients.controller';
import { ClientsService } from './clients.service';
import { Company } from '../companies/company.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Company], 'central')],
  controllers: [ClientsController],
  providers: [ClientsService],
})
export class ClientsModule {}