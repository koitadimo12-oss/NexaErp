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
import { MailModule } from '../mail/mail.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([SuperAdmin], 'central'),

    PassportModule.register({
      defaultStrategy: 'platform-jwt',
    }),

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

    MailModule,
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