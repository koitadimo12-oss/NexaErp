import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Req,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';

import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { RequirePermissions } from '../auth/decorators/require-permissions.decorator';

import { SubscriptionGuard } from '../subscriptions/guards/subscription.guard';
import { RequireActiveSubscription } from '../subscriptions/decorators/require-active-subscription.decorator';

@Controller('products')
@UseGuards(JwtAuthGuard, PermissionsGuard, SubscriptionGuard)
@RequireActiveSubscription()
export class ProductsController {
  constructor(
    private readonly productsService: ProductsService,
  ) {}

  // Liste les produits de l'entreprise connectée.
  @Get()
  @RequirePermissions('products.read')
  findAll(@Req() req: any) {
    return this.productsService.findAll(
      req.user.entrepriseId,
    );
  }

  // Recherche un produit par son ID.
  @Get(':productId')
  @RequirePermissions('products.read')
  findById(
    @Param('productId', ParseUUIDPipe) productId: string,
    @Req() req: any,
  ) {
    return this.productsService.findById(
      productId,
      req.user.entrepriseId,
    );
  }

  // Crée un nouveau produit.
  @Post()
  @RequirePermissions('products.create')
  create(
    @Body() dto: CreateProductDto,
    @Req() req: any,
  ) {
    return this.productsService.create(
      req.user.entrepriseId,
      dto,
    );
  }

  // Modifie un produit.
  @Put(':productId')
  @RequirePermissions('products.update')
  update(
    @Param('productId', ParseUUIDPipe) productId: string,
    @Body() dto: UpdateProductDto,
    @Req() req: any,
  ) {
    return this.productsService.update(
      productId,
      req.user.entrepriseId,
      dto,
    );
  }

  // Supprime un produit.
  @Delete(':productId')
  @RequirePermissions('products.delete')
  remove(
    @Param('productId', ParseUUIDPipe) productId: string,
    @Req() req: any,
  ) {
    return this.productsService.remove(
      productId,
      req.user.entrepriseId,
    );
  }
}