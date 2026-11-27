import {
  Controller,
  Post,
  Body,
  Req,
  UseGuards,
} from '@nestjs/common';

import { PaymentsService } from './payements.service';
import { CreatePaymentDto } from './dto/create-payment.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('payments')
@UseGuards(JwtAuthGuard)
export class PaymentsController {
  constructor(
    private readonly paymentsService: PaymentsService,
  ) {}

  // Demande de paiement pour l'entreprise authentifiée.
  @Post()
  async create(
    @Body() dto: CreatePaymentDto,
    @Req() req: any,
  ) {
    const user = req.user;

    return this.paymentsService.createPayment(
      user.entrepriseId,
      dto,
    );
  }
}