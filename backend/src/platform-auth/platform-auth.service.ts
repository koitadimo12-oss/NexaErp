import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import * as argon2 from 'argon2';

import { SuperAdmin } from './super-admin.entity';
import { PlatformLoginDto } from './dto/platform-login.dto';

@Injectable()
export class PlatformAuthService {
  constructor(
    @InjectRepository(SuperAdmin, 'central')
    private readonly superAdminRepository: Repository<SuperAdmin>,

    private readonly jwtService: JwtService,
  ) {}

  // Authentifie un SUPER_ADMIN et génère son token.
  async login(dto: PlatformLoginDto) {
    const email = dto.email.trim().toLowerCase();

    const superAdmin = await this.superAdminRepository.findOne({
      where: { email },
    });

    if (!superAdmin || !superAdmin.isActive) {
      throw new UnauthorizedException(
        'Identifiants incorrects.',
      );
    }

    const passwordValide = await argon2.verify(
      superAdmin.passwordHash,
      dto.password,
    );

    if (!passwordValide) {
      throw new UnauthorizedException(
        'Identifiants incorrects.',
      );
    }

    superAdmin.lastLoginAt = new Date();

    await this.superAdminRepository.save(superAdmin);

    const payload = {
      sub: superAdmin.id,
      email: superAdmin.email,
      scope: 'platform',
    };

    const accessToken = await this.jwtService.signAsync(payload);

    return {
      accessToken,
      tokenType: 'Bearer',
      admin: {
        id: superAdmin.id,
        email: superAdmin.email,
        name: superAdmin.name,
      },
    };
  }
}