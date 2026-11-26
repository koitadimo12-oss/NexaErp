import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Req,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';

import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { RequirePermissions } from '../auth/decorators/require-permissions.decorator';

import { SubscriptionGuard } from '../subscriptions/guards/subscription.guard';
import { RequireActiveSubscription } from '../subscriptions/decorators/require-active-subscription.decorator';

@Controller('categories')
@UseGuards(JwtAuthGuard, PermissionsGuard, SubscriptionGuard)
@RequireActiveSubscription()
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  // Liste les catégories.
  @Get()
  @RequirePermissions('categories.read')
  findAll(@Req() req: any) {
    return this.categoriesService.findAll(req.user.entrepriseId);
  }

  // Récupère une catégorie.
  @Get(':id')
  @RequirePermissions('categories.read')
  findById(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: any,
  ) {
    return this.categoriesService.findById(
      id,
      req.user.entrepriseId,
    );
  }

  // Crée une catégorie.
  @Post()
  @RequirePermissions('categories.create')
  create(@Body() dto: CreateCategoryDto, @Req() req: any) {
    return this.categoriesService.create(
      req.user.entrepriseId,
      dto,
    );
  }

  // Modifie une catégorie.
  @Patch(':id')
  @RequirePermissions('categories.update')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCategoryDto,
    @Req() req: any,
  ) {
    return this.categoriesService.update(
      id,
      req.user.entrepriseId,
      dto,
    );
  }

  // Supprime une catégorie.
  @Delete(':id')
  @RequirePermissions('categories.delete')
  remove(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: any,
  ) {
    return this.categoriesService.remove(
      id,
      req.user.entrepriseId,
    );
  }
}