import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  UseGuards,
  ParseUUIDPipe,
  Headers,
} from '@nestjs/common';

import { AchatsService } from './achat.service';
import { CreateAchatDto } from './dto/create-achat.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';

import { RequirePermissions } from '../auth/decorators/require-permissions.decorator';
import {
  CurrentUser,
  type CurrentUserData,
} from '../auth/decorators/current-user.decorator';

import { SubscriptionGuard } from '../subscriptions/guards/subscription.guard';
import { RequireActiveSubscription } from '../subscriptions/decorators/require-active-subscription.decorator';

@Controller('achats')
@UseGuards(JwtAuthGuard)
export class AchatsController {
  constructor(
    private readonly achatsService: AchatsService,
  ) {}

  // Liste les achats.
  @Get()
  @UseGuards(PermissionsGuard, SubscriptionGuard)
  @RequirePermissions('achats.read')
  @RequireActiveSubscription()
  findAll(@CurrentUser() user: CurrentUserData) {
    return this.achatsService.findAll(user.entrepriseId);
  }

  // Consulte un achat.
  @Get(':id')
  @UseGuards(PermissionsGuard, SubscriptionGuard)
  @RequirePermissions('achats.read')
  @RequireActiveSubscription()
  findOne(
    @CurrentUser() user: CurrentUserData,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.achatsService.findOne(user.entrepriseId, id);
  }

  // Crée un achat.
  // Crée un achat.
@Post()
@UseGuards(PermissionsGuard, SubscriptionGuard)
@RequirePermissions('achats.create')
@RequireActiveSubscription()
create(
  @CurrentUser() user: CurrentUserData,
  @Body() dto: CreateAchatDto,
  @Headers('idempotency-key') idempotencyKey: string,
) {
  return this.achatsService.create(
    user.entrepriseId,
    dto,
    idempotencyKey,
  );
}
  // Réceptionne un achat.
  @Patch(':id/reception')
  @UseGuards(PermissionsGuard, SubscriptionGuard)
  @RequirePermissions('achats.update')
  @RequireActiveSubscription()
  receive(
    @CurrentUser() user: CurrentUserData,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.achatsService.receive(user.entrepriseId, id);
  }

  // Annule un achat.
  @Patch(':id/annulation')
  @UseGuards(PermissionsGuard, SubscriptionGuard)
  @RequirePermissions('achats.update')
  @RequireActiveSubscription()
  cancel(
    @CurrentUser() user: CurrentUserData,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.achatsService.cancel(user.entrepriseId, id);
  }
}