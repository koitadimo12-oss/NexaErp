import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import {
  Company,
  CompanyStatus,
} from '../../companies/company.entity';

// Informations contenues dans le token JWT.
export interface JwtPayload {
  sub: string;
  email: string;
  entrepriseId: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,

    @InjectRepository(Company, 'central')
    private readonly companyRepository: Repository<Company>,
  ) {
    const secret = configService.get<string>('JWT_SECRET');

    // Vérifie la configuration de la clé secrète.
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

  // Vérifie le token et le statut de l'entreprise.
  async validate(payload: JwtPayload) {
    if (
      !payload ||
      typeof payload.sub !== 'string' ||
      typeof payload.entrepriseId !== 'string' ||
      typeof payload.email !== 'string'
    ) {
      throw new UnauthorizedException('Token invalide.');
    }

    // Vérifie que l'entreprise est toujours autorisée.
    const entreprise = await this.companyRepository.findOne({
      where: {
        id: payload.entrepriseId,
        status: CompanyStatus.ACTIVE,
        isActive: true,
      },
    });

    if (!entreprise) {
      throw new UnauthorizedException(
        'Votre entreprise n’est pas autorisée à accéder à NexaERP.',
      );
    }

    return {
      id: payload.sub,
      email: payload.email,
      entrepriseId: payload.entrepriseId,
      databaseName: entreprise.databaseName,
    };
  }
}