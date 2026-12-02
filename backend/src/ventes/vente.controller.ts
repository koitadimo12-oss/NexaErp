import {
  Controller,
  Post,
  Get,
  Body,
  Req,
  Param,
  Patch,
  UseGuards,
  ParseUUIDPipe,
  Headers,
} from '@nestjs/common';

import { VentesService } from './vente.service';
import { CreateVenteDto } from './dto/create-vente.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { RequirePermissions } from '../auth/decorators/require-permissions.decorator';

import { SubscriptionGuard } from '../subscriptions/guards/subscription.guard';
import { RequireActiveSubscription } from '../subscriptions/decorators/require-active-subscription.decorator';

@Controller('ventes')
@UseGuards(JwtAuthGuard, SubscriptionGuard)
@RequireActiveSubscription()
export class VentesController {
  constructor(private readonly ventesService: VentesService) {}

    // Crée une vente avec protection contre les doublons.
  @Post()
  @UseGuards(PermissionsGuard)
  @RequirePermissions('ventes.create')
  async create(
    @Body() dto: CreateVenteDto,
    @Req() req: any,
    @Headers('idempotency-key') idempotencyKey: string,
  ) {
    const user = req.user;

    return this.ventesService.create(
      user.databaseName,
      user.entrepriseId,
      dto,
      idempotencyKey,
    );
  }
  // Consulte toutes les ventes.
  @Get()
  @UseGuards(PermissionsGuard)
  @RequirePermissions('ventes.read')
  async findAll(@Req() req: any) {
    const user = req.user;

    return this.ventesService.findAll(
      user.databaseName,
      user.entrepriseId,
    );
  }

  // Consulte une vente.
  @Get(':id')
  @UseGuards(PermissionsGuard)
  @RequirePermissions('ventes.read')
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: any,
  ) {
    const user = req.user;

    return this.ventesService.findOne(
      user.databaseName,
      user.entrepriseId,
      id,
    );
  }

  // Annule une vente.
  @Patch(':id/annuler')
  @UseGuards(PermissionsGuard)
  @RequirePermissions('ventes.cancel')
  async cancel(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: any,
  ) {
    const user = req.user;

    return this.ventesService.cancel(
      user.databaseName,
      user.entrepriseId,
      id,
    );
  }
}