import { IsEnum } from 'class-validator';

import {
  PaymentMethod,
  SubscriptionPlan,
} from '../payement.entity';

// Données autorisées pour demander un paiement.
export class CreatePaymentDto {
  @IsEnum(PaymentMethod)
  paymentMethod: PaymentMethod;

  @IsEnum(SubscriptionPlan)
  plan: SubscriptionPlan;
}