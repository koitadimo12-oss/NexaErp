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

import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { RequirePermissions } from '../auth/decorators/require-permissions.decorator';

import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { CurrentUserData } from '../auth/decorators/current-user.decorator';

import { RequireActiveSubscription } from '../subscriptions/decorators/require-active-subscription.decorator';
import { SubscriptionGuard } from '../subscriptions/guards/subscription.guard';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // Récupère le profil de l'utilisateur connecté.
  @Get('me')
  getProfile(@CurrentUser() user: CurrentUserData) {
    return this.usersService.findProfile(user.id, user.entrepriseId);
  }

  // Liste les utilisateurs de l'entreprise.
  @Get()
  @UseGuards(PermissionsGuard, SubscriptionGuard)
  @RequirePermissions('users.read')
  @RequireActiveSubscription()
  findAll(@CurrentUser() user: CurrentUserData) {
    return this.usersService.findAll(user.entrepriseId);
  }

  // Récupère un utilisateur spécifique.
  @Get(':id')
  @UseGuards(PermissionsGuard, SubscriptionGuard)
  @RequirePermissions('users.read')
  @RequireActiveSubscription()
  findById(
    @CurrentUser() user: CurrentUserData,
    @Param('id') id: string,
  ) {
    return this.usersService.findById(id, user.entrepriseId);
  }

  // Crée un utilisateur.
  @Post()
  @UseGuards(PermissionsGuard, SubscriptionGuard)
  @RequirePermissions('users.create')
  @RequireActiveSubscription()
  create(
    @CurrentUser() user: CurrentUserData,
    @Body() dto: CreateUserDto,
  ) {
    return this.usersService.create(
      user.entrepriseId,
      dto,
      user.id,
    );
  }

  // Modifie un utilisateur.
  @Patch(':id')
  @UseGuards(PermissionsGuard, SubscriptionGuard)
  @RequirePermissions('users.update')
  @RequireActiveSubscription()
  update(
    @Param('id') id: string,
    @CurrentUser() user: CurrentUserData,
    @Body() dto: UpdateUserDto,
  ) {
    return this.usersService.update(
      id,
      user.entrepriseId,
      dto,
      user.id,
    );
  }

  // Supprime un utilisateur.
  @Delete(':id')
  @UseGuards(PermissionsGuard, SubscriptionGuard)
  @RequirePermissions('users.delete')
  @RequireActiveSubscription()
  remove(
    @Param('id') id: string,
    @CurrentUser() user: CurrentUserData,
  ) {
    return this.usersService.remove(
      id,
      user.entrepriseId,
      user.id,
    );
  }
}