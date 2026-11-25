
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ProductsController } from './product.controller';
import { ProductsService } from './products.service';
import { Company } from '../companies/company.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Company], 'central'),
  ],
  controllers: [ProductsController],
  providers: [ProductsService],
})
export class ProductsModule {}
