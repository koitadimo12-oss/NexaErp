import {
  Injectable,
  UnauthorizedException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import * as argon2 from 'argon2';
import { randomInt } from 'crypto';

import { SuperAdmin } from './super-admin.entity';
import { PlatformLoginDto } from './dto/platform-login.dto';
import { MailService } from '../mail/mail.service';

@Injectable()
export class PlatformAuthService {
  constructor(
    @InjectRepository(SuperAdmin, 'central')
    private readonly superAdminRepository: Repository<SuperAdmin>,

    private readonly jwtService: JwtService,

    private readonly mailService: MailService,
  ) {}

  // Vérifie les identifiants et envoie un code OTP.
  async login(dto: PlatformLoginDto) {
    const email = dto.email.trim().toLowerCase();

    const superAdmin = await this.superAdminRepository.findOne({
      where: { email },
    });

    if (!superAdmin || !superAdmin.isActive) {
      throw new UnauthorizedException('Identifiants incorrects.');
    }

    const passwordValide = await argon2.verify(
      superAdmin.passwordHash,
      dto.password,
    );

    if (!passwordValide) {
      throw new UnauthorizedException('Identifiants incorrects.');
    }

    const otp = randomInt(100000, 1000000).toString();

    superAdmin.otpHash = await argon2.hash(otp);
    superAdmin.otpExpiresAt = new Date(Date.now() + 5 * 60 * 1000);
    superAdmin.otpAttempts = 0;

    await this.superAdminRepository.save(superAdmin);

    try {
      await this.mailService.sendOtp(superAdmin.email, otp);
    } catch {
      superAdmin.otpHash = null;
      superAdmin.otpExpiresAt = null;
      superAdmin.otpAttempts = 0;

      await this.superAdminRepository.save(superAdmin);

      throw new InternalServerErrorException(
        "Impossible d'envoyer le code de vérification.",
      );
    }

    return {
      message: 'Un code de vérification a été envoyé par e-mail.',
      requiresOtp: true,
      admin: {
        id: superAdmin.id,
        email: superAdmin.email,
        name: superAdmin.name,
      },
    };
  }

  // Vérifie le code OTP et délivre le JWT.
  async verifyOtp(email: string, code: string) {
    const normalizedEmail = email.trim().toLowerCase();

    const superAdmin = await this.superAdminRepository.findOne({
      where: { email: normalizedEmail },
    });

    if (
      !superAdmin ||
      !superAdmin.isActive ||
      !superAdmin.otpHash ||
      !superAdmin.otpExpiresAt
    ) {
      throw new UnauthorizedException(
        'Code de vérification invalide ou expiré.',
      );
    }

    if (superAdmin.otpExpiresAt.getTime() <= Date.now()) {
      superAdmin.otpHash = null;
      superAdmin.otpExpiresAt = null;
      superAdmin.otpAttempts = 0;

      await this.superAdminRepository.save(superAdmin);

      throw new UnauthorizedException(
        'Le code de vérification a expiré.',
      );
    }

    if (superAdmin.otpAttempts >= 5) {
      throw new UnauthorizedException(
        'Nombre maximal de tentatives atteint. Demandez un nouveau code.',
      );
    }

    const codeValide = await argon2.verify(
      superAdmin.otpHash,
      code,
    );

    if (!codeValide) {
      superAdmin.otpAttempts += 1;

      if (superAdmin.otpAttempts >= 5) {
        superAdmin.otpHash = null;
        superAdmin.otpExpiresAt = null;
        superAdmin.otpAttempts = 0;
      }

      await this.superAdminRepository.save(superAdmin);

      throw new UnauthorizedException(
        'Code de vérification incorrect.',
      );
    }

    // Le code est supprimé après utilisation.
    superAdmin.otpHash = null;
    superAdmin.otpExpiresAt = null;
    superAdmin.otpAttempts = 0;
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