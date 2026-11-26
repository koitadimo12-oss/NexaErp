import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';

import { Reflector } from '@nestjs/core';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import {
  Company,
  CompanyStatus,
} from '../../companies/company.entity';

import { User } from '../../users/user.entity';
import { TenantConnectionService } from '../../database/tenant-connection.service';

import { REQUIRED_PERMISSIONS } from '../decorators/require-permissions.decorator';

// Vérifie les permissions de l'utilisateur dans sa base tenant.
@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,

    @InjectRepository(Company, 'central')
    private readonly companyRepository: Repository<Company>,

    private readonly tenantConnectionService: TenantConnectionService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const permissions = this.reflector.getAllAndOverride<string[]>(
      REQUIRED_PERMISSIONS,
      [context.getHandler(), context.getClass()],
    );

    if (!permissions || permissions.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const utilisateurConnecte = request.user;

    // Vérifie l'authentification.
    if (!utilisateurConnecte?.id || !utilisateurConnecte?.entrepriseId) {
      throw new UnauthorizedException('Utilisateur non authentifié.');
    }

    // Vérifie que l'entreprise existe et n'est pas suspendue.
    const entreprise = await this.companyRepository.findOne({
      where: {
        id: utilisateurConnecte.entrepriseId,
        status: CompanyStatus.ACTIVE,
        isActive: true,
      },
    });

    if (!entreprise) {
      throw new ForbiddenException(
        'Entreprise introuvable, désactivée ou suspendue.',
      );
    }

    // Récupère la connexion de l'entreprise.
    const connexion = await this.tenantConnectionService.getConnection(
      entreprise.databaseName,
    );

    // Récupère l'utilisateur et son rôle.
    const utilisateur = await connexion.getRepository(User).findOne({
      where: {
        id: utilisateurConnecte.id,
        entrepriseId: utilisateurConnecte.entrepriseId,
        estActif: true,
      },
      relations: {
        role: true,
      },
    });

    if (!utilisateur || !utilisateur.role) {
      throw new ForbiddenException('Utilisateur ou rôle introuvable.');
    }

    const permissionsUtilisateur = utilisateur.role.permissions ?? [];

    // L'administrateur possède toutes les permissions.
    if (permissionsUtilisateur.includes('*')) {
      return true;
    }

    // Vérifie toutes les permissions demandées.
    const autorise = permissions.every((permission) =>
      permissionsUtilisateur.includes(permission),
    );

    if (!autorise) {
      throw new ForbiddenException(
        'Vous ne disposez pas des permissions nécessaires.',
      );
    }

    return true;
  }
}