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
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateMouvementStockDto } from './dto/create-mouvement-stock.dto';

import { SubscriptionGuard } from '../subscriptions/guards/subscription.guard';
import { RequireActiveSubscription } from '../subscriptions/decorators/require-active-subscription.decorator';

@Controller('stock')
@UseGuards(JwtAuthGuard, SubscriptionGuard)
@RequireActiveSubscription()
export class StockController {
  constructor(private readonly stockService: StockService) {}

  @Post()
  async create(@Body() dto: CreateStockDto, @Req() req: any) {
    const user = req.user;

    return this.stockService.create(
      user.databaseName,
      user.entrepriseId,
      dto,
    );
  }

  @Get()
  async findAll(@Req() req: any) {
    const user = req.user;

    return this.stockService.findAll(
      user.databaseName,
      user.entrepriseId,
    );
  }

  @Get('alertes')
  async findLowStock(@Req() req: any) {
    const user = req.user;

    return this.stockService.findLowStock(
      user.databaseName,
      user.entrepriseId,
    );
  }

  @Get(':id')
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

  @Post(':id/mouvements')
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

  @Get(':id/mouvements')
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