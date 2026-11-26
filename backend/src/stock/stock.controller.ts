import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Req,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';

import { StockService } from './stock.service';
import { CreateStockDto } from './dto/create-stock.dto';
import { CreateMouvementStockDto } from './dto/create-mouvement-stock.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { RequirePermissions } from '../auth/decorators/require-permissions.decorator';

import { SubscriptionGuard } from '../subscriptions/guards/subscription.guard';
import { RequireActiveSubscription } from '../subscriptions/decorators/require-active-subscription.decorator';

@Controller('stock')
@UseGuards(JwtAuthGuard, SubscriptionGuard)
@RequireActiveSubscription()
export class StockController {
  constructor(private readonly stockService: StockService) {}

  // Crée un stock.
  @Post()
  @UseGuards(PermissionsGuard)
  @RequirePermissions('stock.create')
  async create(@Body() dto: CreateStockDto, @Req() req: any) {
    const user = req.user;

    return this.stockService.create(
      user.databaseName,
      user.entrepriseId,
      dto,
    );
  }

  // Consulte le stock.
  @Get()
  @UseGuards(PermissionsGuard)
  @RequirePermissions('stock.read')
  async findAll(@Req() req: any) {
    const user = req.user;

    return this.stockService.findAll(
      user.databaseName,
      user.entrepriseId,
    );
  }

  // Consulte les alertes de stock.
  @Get('alertes')
  @UseGuards(PermissionsGuard)
  @RequirePermissions('stock.read')
  async findLowStock(@Req() req: any) {
    const user = req.user;

    return this.stockService.findLowStock(
      user.databaseName,
      user.entrepriseId,
    );
  }

  // Consulte un stock.
  @Get(':id')
  @UseGuards(PermissionsGuard)
  @RequirePermissions('stock.read')
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: any,
  ) {
    const user = req.user;

    return this.stockService.findOne(
      user.databaseName,
      user.entrepriseId,
      id,
    );
  }

  // Enregistre un mouvement de stock.
  @Post(':id/mouvements')
  @UseGuards(PermissionsGuard)
  @RequirePermissions('stock.movement.create')
  async createMovement(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CreateMouvementStockDto,
    @Req() req: any,
  ) {
    const user = req.user;

    return this.stockService.createMovement(
      user.databaseName,
      user.entrepriseId,
      id,
      dto,
    );
  }

  // Consulte les mouvements d'un stock.
  @Get(':id/mouvements')
  @UseGuards(PermissionsGuard)
  @RequirePermissions('stock.read')
  async findMovements(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: any,
  ) {
    const user = req.user;

    return this.stockService.findMovements(
      user.databaseName,
      user.entrepriseId,
      id,
    );
  }
}