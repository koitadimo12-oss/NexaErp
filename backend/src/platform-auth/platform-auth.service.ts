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

  // Vérifie le code OTP de manière transactionnelle.
  async verifyOtp(email: string, code: string) {
    const normalizedEmail = email.trim().toLowerCase();

    const resultat = await this.superAdminRepository.manager.transaction(
      async (manager) => {
        const repository = manager.getRepository(SuperAdmin);

        const superAdmin = await repository.findOne({
          where: { email: normalizedEmail },
          lock: { mode: 'pessimistic_write' },
        });

        if (!superAdmin || !superAdmin.isActive) {
          return { error: 'Code de vérification invalide ou expiré.' };
        }

        if (!superAdmin.otpHash || !superAdmin.otpExpiresAt) {
          return { error: 'Code de vérification invalide ou expiré.' };
        }

        if (superAdmin.otpExpiresAt.getTime() <= Date.now()) {
          superAdmin.otpHash = null;
          superAdmin.otpExpiresAt = null;
          superAdmin.otpAttempts = 0;

          await repository.save(superAdmin);

          return { error: 'Le code de vérification a expiré.' };
        }

        if (superAdmin.otpAttempts >= 5) {
          return {
            error: 'Nombre maximal de tentatives atteint. Demandez un nouveau code.',
          };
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

          await repository.save(superAdmin);

          return { error: 'Code de vérification incorrect.' };
        }

        // Supprime définitivement le code après utilisation.
        superAdmin.otpHash = null;
        superAdmin.otpExpiresAt = null;
        superAdmin.otpAttempts = 0;
        superAdmin.lastLoginAt = new Date();

        await repository.save(superAdmin);

        return {
          admin: {
            id: superAdmin.id,
            email: superAdmin.email,
            name: superAdmin.name,
          },
        };
      },
    );

    if ('error' in resultat) {
      throw new UnauthorizedException(resultat.error);
    }

    const payload = {
      sub: resultat.admin.id,
      email: resultat.admin.email,
      scope: 'platform',
    };

    const accessToken = await this.jwtService.signAsync(payload);

    return {
      accessToken,
      tokenType: 'Bearer',
      admin: resultat.admin,
    };
  }
}