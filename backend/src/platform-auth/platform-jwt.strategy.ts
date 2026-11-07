import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Repository } from 'typeorm';

import { SuperAdmin } from './super-admin.entity';

// Structure du JWT réservé à la plateforme.
export interface PlatformJwtPayload {
  sub: string;
  email: string;
  scope: 'platform';
}

@Injectable()
export class PlatformJwtStrategy extends PassportStrategy(
  Strategy,
  'platform-jwt',
) {
  constructor(
    configService: ConfigService,

    @InjectRepository(SuperAdmin, 'central')
    private readonly superAdminRepository: Repository<SuperAdmin>,
  ) {
    const secret = configService.getOrThrow<string>(
      'PLATFORM_JWT_SECRET',
    );

    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: secret,
    });
  }

  // Vérifie le compte à chaque requête protégée.
  async validate(payload: PlatformJwtPayload) {
    if (
      !payload.sub ||
      !payload.email ||
      payload.scope !== 'platform'
    ) {
      throw new UnauthorizedException('Token invalide.');
    }

    const superAdmin = await this.superAdminRepository.findOne({
      where: {
        id: payload.sub,
        email: payload.email,
        isActive: true,
      },
    });

    if (!superAdmin) {
      throw new UnauthorizedException(
        'Compte SUPER_ADMIN inexistant ou désactivé.',
      );
    }

    return {
      id: superAdmin.id,
      email: superAdmin.email,
      name: superAdmin.name,
    };
  }
}