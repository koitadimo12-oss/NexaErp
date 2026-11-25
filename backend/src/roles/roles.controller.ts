import {
  Controller,
  Get,
  Param,
  Post,
  Body,
  Patch,
  Delete,
  UseGuards,
} from '@nestjs/common';

import { CreateRoleDto } from './dto/create-role.dto';
import { RolesService } from './roles.service';
import { UpdateRoleDto } from './dto/update-role.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';

import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { CurrentUserData } from '../auth/decorators/current-user.decorator';

import { RequirePermissions } from '../auth/decorators/require-permissions.decorator';

import { RequireActiveSubscription } from '../subscriptions/decorators/require-active-subscription.decorator';
import { SubscriptionGuard } from '../subscriptions/guards/subscription.guard';

// Contrôleur protégé pour la gestion des rôles.
@Controller('roles')
@UseGuards(JwtAuthGuard)
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  // Consulte les permissions disponibles.
  @Get('permissions')
  @UseGuards(PermissionsGuard, SubscriptionGuard)
  @RequirePermissions('roles.read')
  @RequireActiveSubscription()
  getAvailablePermissions() {
    return this.rolesService.getAvailablePermissions();
  }

  // Liste les rôles de l'entreprise.
  @Get()
  @UseGuards(PermissionsGuard, SubscriptionGuard)
  @RequirePermissions('roles.read')
  @RequireActiveSubscription()
  findAll(@CurrentUser() user: CurrentUserData) {
    return this.rolesService.findAll(user.entrepriseId);
  }

  // Consulte un rôle précis.
  @Get(':id')
  @UseGuards(PermissionsGuard, SubscriptionGuard)
  @RequirePermissions('roles.read')
  @RequireActiveSubscription()
  findById(
    @CurrentUser() user: CurrentUserData,
    @Param('id') id: string,
  ) {
    return this.rolesService.findById(id, user.entrepriseId);
  }

  // Crée un nouveau rôle dans l'entreprise.
  @Post()
  @UseGuards(PermissionsGuard, SubscriptionGuard)
  @RequirePermissions('roles.create')
  @RequireActiveSubscription()
  create(
    @CurrentUser() user: CurrentUserData,
    @Body() dto: CreateRoleDto,
  ) {
    return this.rolesService.create(
      user.entrepriseId,
      user.id,
      dto,
    );
  }

  // Modifie un rôle personnalisé.
  @Patch(':id')
  @UseGuards(PermissionsGuard, SubscriptionGuard)
  @RequirePermissions('roles.update')
  @RequireActiveSubscription()
  update(
    @CurrentUser() user: CurrentUserData,
    @Param('id') id: string,
    @Body() dto: UpdateRoleDto,
  ) {
    return this.rolesService.update(
      id,
      user.entrepriseId,
      user.id,
      dto,
    );
  }

  // Supprime un rôle personnalisé.
  @Delete(':id')
  @UseGuards(PermissionsGuard, SubscriptionGuard)
  @RequirePermissions('roles.delete')
  @RequireActiveSubscription()
  remove(
    @CurrentUser() user: CurrentUserData,
    @Param('id') id: string,
  ) {
    return this.rolesService.remove(id, user.entrepriseId);
  }
}