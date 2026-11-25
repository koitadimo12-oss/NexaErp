import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';

import { Throttle, ThrottlerGuard } from '@nestjs/throttler';

import { PlatformAuthService } from './platform-auth.service';
import { PlatformJwtAuthGuard } from './platform-jwt-auth.guard';
import { PlatformLoginDto } from './dto/platform-login.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';

@Controller('platform/auth')
export class PlatformAuthController {
  constructor(
    private readonly platformAuthService: PlatformAuthService,
  ) {}

  // Vérifie les identifiants et envoie le code OTP.
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  async login(@Body() dto: PlatformLoginDto) {
    return this.platformAuthService.login(dto);
  }

  // Vérifie le code OTP et délivre le JWT.
  @Post('verify-otp')
  @HttpCode(HttpStatus.OK)
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  async verifyOtp(@Body() dto: VerifyOtpDto) {
    return this.platformAuthService.verifyOtp(
      dto.email,
      dto.code,
    );
  }

  // Récupère les informations du SUPER_ADMIN connecté.
  @Get('me')
  @UseGuards(PlatformJwtAuthGuard)
  getProfile(@Req() request: any) {
    return request.user;
  }
}