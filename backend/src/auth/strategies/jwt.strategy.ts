import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

// Informations contenues dans le token JWT.
export interface JwtPayload {
  sub: string;
  email: string;
  entrepriseId: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(configService: ConfigService) {
    const secret = configService.get<string>('JWT_SECRET');

    // Vérifie que la clé secrète est correctement configurée.
    if (!secret || secret.length < 64) {
      throw new Error(
        'JWT_SECRET doit être configuré avec une clé suffisamment longue.',
      );
    }

    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: secret,
    });
  }

  // Vérifie les données du token après validation de sa signature.
  validate(payload: JwtPayload) {
    if (
      !payload ||
      typeof payload.sub !== 'string' ||
      typeof payload.entrepriseId !== 'string' ||
      typeof payload.email !== 'string'
    ) {
      throw new UnauthorizedException('Token invalide.');
    }

    // Ces données seront accessibles dans req.user.
    return {
      id: payload.sub,
      email: payload.email,
      entrepriseId: payload.entrepriseId,
    };
  }
}