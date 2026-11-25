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
} from '@nestjs/common';

import { VentesService } from './vente.service';
import { CreateVenteDto } from './dto/create-vente.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { SubscriptionGuard } from '../subscriptions/guards/subscription.guard';
import { RequireActiveSubscription } from '../subscriptions/decorators/require-active-subscription.decorator';

@Controller('ventes')
@UseGuards(JwtAuthGuard, SubscriptionGuard)
@RequireActiveSubscription()
export class VentesController {
  constructor(private readonly ventesService: VentesService) {}

  // Crée une vente.
  @Post()
  async create(@Body() dto: CreateVenteDto, @Req() req: any) {
    const user = req.user;

    return this.ventesService.create(
      user.databaseName,
      user.entrepriseId,
      dto,
    );
  }

  // Récupère toutes les ventes de l'entreprise.
  @Get()
  async findAll(@Req() req: any) {
    const user = req.user;

    return this.ventesService.findAll(
      user.databaseName,
      user.entrepriseId,
    );
  }

  // Récupère une vente.
  @Get(':id')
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