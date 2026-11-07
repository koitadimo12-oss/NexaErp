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

import { PlatformAuthService } from './platform-auth.service';
import { PlatformJwtAuthGuard } from './platform-jwt-auth.guard';
import { PlatformLoginDto } from './dto/platform-login.dto';

@Controller('platform/auth')
export class PlatformAuthController {
  constructor(
    private readonly platformAuthService: PlatformAuthService,
  ) {}

  // Connexion du SUPER_ADMIN.
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() dto: PlatformLoginDto) {
    return this.platformAuthService.login(dto);
  }

  // Récupère les informations du SUPER_ADMIN connecté.
  @Get('me')
  @UseGuards(PlatformJwtAuthGuard)
  getProfile(@Req() request: any) {
    return request.user;
  }
}