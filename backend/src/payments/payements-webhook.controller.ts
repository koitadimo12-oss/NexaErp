
import {
  Controller,
  Post,
  Headers,
  Req,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';

import { SkipThrottle } from '@nestjs/throttler';
import { ConfigService } from '@nestjs/config';
import { createHmac, timingSafeEqual } from 'crypto';

import type { RawBodyRequest } from '@nestjs/common';
import type { Request } from 'express';

import { PaymentsService } from './payements.service';

@Controller('payments')
export class PaymentsWebhookController {
  constructor(
    private readonly configService: ConfigService,
    private readonly paymentsService: PaymentsService,
  ) {}

  @Post('webhook')
  @SkipThrottle()
  async handleWebhook(
    @Headers('x-signature') signature: string,
    @Req() req: RawBodyRequest<Request>,
  ) {
    const secret = this.configService.get<string>(
      'NABOOPAY_WEBHOOK_SECRET',
    );

    // Vérification de la configuration.
    if (!secret || !signature || !req.rawBody) {
      throw new UnauthorizedException(
        'Signature webhook manquante.',
      );
    }

    // Vérification du format hexadécimal.
    if (!/^[a-fA-F0-9]{64}$/.test(signature)) {
      throw new UnauthorizedException(
        'Format de signature invalide.',
      );
    }

    // Calcul de la signature HMAC SHA-256.
    const expectedSignature = createHmac('sha256', secret)
      .update(req.rawBody)
      .digest('hex');

    const received = Buffer.from(signature, 'hex');
    const expected = Buffer.from(expectedSignature, 'hex');

    // Comparaison sécurisée des signatures.
    if (
      received.length !== expected.length ||
      !timingSafeEqual(received, expected)
    ) {
      throw new UnauthorizedException(
        'Signature webhook invalide.',
      );
    }

    // Vérification du contenu reçu.
    const payload = req.body;

    if (
      !payload ||
      typeof payload !== 'object' ||
      Array.isArray(payload)
    ) {
      throw new BadRequestException(
        'Payload webhook invalide.',
      );
    }

    // Transmission au service après validation HMAC.
    return this.paymentsService.processWebhook(payload);
  }
}
