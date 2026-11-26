import {
  Controller,
  Get,
  Param,
  Post,
  Body,
  Patch,
  Delete,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';

import { FournisseursService } from './fournisseurs.service';
import { CreateFournisseurDto } from './dto/create-fournisseur.dto';
import { UpdateFournisseurDto } from './dto/update-fournisseur.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { RequirePermissions } from '../auth/decorators/require-permissions.decorator';

import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { CurrentUserData } from '../auth/decorators/current-user.decorator';

import { RequireActiveSubscription } from '../subscriptions/decorators/require-active-subscription.decorator';
import { SubscriptionGuard } from '../subscriptions/guards/subscription.guard';

@Controller('fournisseurs')
@UseGuards(JwtAuthGuard)
export class FournisseursController {
  constructor(
    private readonly fournisseursService: FournisseursService,
  ) {}

  // Liste les fournisseurs.
  @Get()
  @UseGuards(PermissionsGuard, SubscriptionGuard)
  @RequirePermissions('fournisseurs.read')
  @RequireActiveSubscription()
  findAll(@CurrentUser() user: CurrentUserData) {
    return this.fournisseursService.findAll(user.entrepriseId);
  }

  // Consulte un fournisseur.
  @Get(':id')
  @UseGuards(PermissionsGuard, SubscriptionGuard)
  @RequirePermissions('fournisseurs.read')
  @RequireActiveSubscription()
  findOne(
    @CurrentUser() user: CurrentUserData,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.fournisseursService.findOne(user.entrepriseId, id);
  }

  // Crée un fournisseur.
  @Post()
  @UseGuards(PermissionsGuard, SubscriptionGuard)
  @RequirePermissions('fournisseurs.create')
  @RequireActiveSubscription()
  create(
    @CurrentUser() user: CurrentUserData,
    @Body() dto: CreateFournisseurDto,
  ) {
    return this.fournisseursService.create(user.entrepriseId, dto);
  }

  // Modifie un fournisseur.
  @Patch(':id')
  @UseGuards(PermissionsGuard, SubscriptionGuard)
  @RequirePermissions('fournisseurs.update')
  @RequireActiveSubscription()
  update(
    @CurrentUser() user: CurrentUserData,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateFournisseurDto,
  ) {
    return this.fournisseursService.update(
      user.entrepriseId,
      id,
      dto,
    );
  }

  // Supprime un fournisseur.
  @Delete(':id')
  @UseGuards(PermissionsGuard, SubscriptionGuard)
  @RequirePermissions('fournisseurs.delete')
  @RequireActiveSubscription()
  remove(
    @CurrentUser() user: CurrentUserData,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.fournisseursService.remove(user.entrepriseId, id);
  }
}