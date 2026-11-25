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

import { ClientsService } from './clients.service';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { RequirePermissions } from '../auth/decorators/require-permissions.decorator';

import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { CurrentUserData } from '../auth/decorators/current-user.decorator';

import { RequireActiveSubscription } from '../subscriptions/decorators/require-active-subscription.decorator';
import { SubscriptionGuard } from '../subscriptions/guards/subscription.guard';

@Controller('clients')
@UseGuards(JwtAuthGuard)
export class ClientsController {
  constructor(private readonly clientsService: ClientsService) {}

  // Liste les clients de l'entreprise.
  @Get()
  @UseGuards(PermissionsGuard, SubscriptionGuard)
  @RequirePermissions('clients.read')
  @RequireActiveSubscription()
  findAll(@CurrentUser() user: CurrentUserData) {
    return this.clientsService.findAll(user.entrepriseId);
  }

  // Consulte un client.
  @Get(':id')
  @UseGuards(PermissionsGuard, SubscriptionGuard)
  @RequirePermissions('clients.read')
  @RequireActiveSubscription()
  findById(
    @CurrentUser() user: CurrentUserData,
    @Param('id') id: string,
  ) {
    return this.clientsService.findById(id, user.entrepriseId);
  }

  // Crée un client.
  @Post()
  @UseGuards(PermissionsGuard, SubscriptionGuard)
  @RequirePermissions('clients.create')
  @RequireActiveSubscription()
  create(
    @CurrentUser() user: CurrentUserData,
    @Body() dto: CreateClientDto,
  ) {
    return this.clientsService.create(user.entrepriseId, dto);
  }

  // Modifie un client.
  @Patch(':id')
  @UseGuards(PermissionsGuard, SubscriptionGuard)
  @RequirePermissions('clients.update')
  @RequireActiveSubscription()
  update(
    @Param('id') id: string,
    @CurrentUser() user: CurrentUserData,
    @Body() dto: UpdateClientDto,
  ) {
    return this.clientsService.update(id, user.entrepriseId, dto);
  }

  // Supprime un client.
  @Delete(':id')
  @UseGuards(PermissionsGuard, SubscriptionGuard)
  @RequirePermissions('clients.delete')
  @RequireActiveSubscription()
  remove(
    @Param('id') id: string,
    @CurrentUser() user: CurrentUserData,
  ) {
    return this.clientsService.remove(id, user.entrepriseId);
  }
}