import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Payment } from './payement.entity';
import { PaymentsService } from './payements.service';
import { PaymentsController } from './payements.controller';
import { PaymentsWebhookController } from './payements-webhook.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Payment], 'central'),
  ],
  controllers: [
    PaymentsController,
    PaymentsWebhookController,
  ],
  providers: [PaymentsService],
  exports: [PaymentsService],
})
export class PaymentsModule {}