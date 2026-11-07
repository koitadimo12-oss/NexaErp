import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';

import { SuperAdmin } from './super-admin.entity';
import { PlatformAuthService } from './platform-auth.service';
import { PlatformAuthController } from './platform-auth.controller';
import { PlatformJwtStrategy } from './platform-jwt.strategy';
import { PlatformJwtAuthGuard } from './platform-jwt-auth.guard';

@Module({
  imports: [
    // Utilise la table SUPER_ADMIN de la base centrale.
    TypeOrmModule.forFeature([SuperAdmin], 'central'),

    PassportModule.register({
      defaultStrategy: 'platform-jwt',
    }),

    // Configure un JWT indépendant des utilisateurs des entreprises.
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow<string>('PLATFORM_JWT_SECRET'),
        signOptions: {
          expiresIn: '15m',
        },
      }),
    }),
  ],

  controllers: [PlatformAuthController],

  providers: [
    PlatformAuthService,
    PlatformJwtStrategy,
    PlatformJwtAuthGuard,
  ],

  exports: [
    PlatformAuthService,
    PlatformJwtAuthGuard,
  ],
})
export class PlatformAuthModule {}