import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';

import {
  Repository,
  QueryFailedError,
} from 'typeorm';

import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { Role } from './role.entity';
import { AVAILABLE_PERMISSIONS } from './permissions.constants';
import { User } from '../users/user.entity';
import { Company } from '../companies/company.entity';
import { TenantConnectionService } from '../database/tenant-connection.service';

// Gère les rôles et les permissions des entreprises.
@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Company, 'central')
    private readonly companyRepository: Repository<Company>,

    private readonly tenantConnectionService: TenantConnectionService,
  ) {}

  // Récupère le dépôt des rôles de l'entreprise.
  private async getRoleRepository(entrepriseId: string) {
    const entreprise = await this.companyRepository.findOne({
      where: {
        id: entrepriseId,
        isActive: true,
      },
    });

    if (!entreprise) {
      throw new NotFoundException('Entreprise introuvable ou inactive.');
    }

    const connexion = await this.tenantConnectionService.getConnection(
      entreprise.databaseName,
    );

    return connexion.getRepository(Role);
  }

  // Récupère les permissions réelles de l'utilisateur connecté.
  private async getUserPermissions(
    entrepriseId: string,
    userId: string,
  ): Promise<string[]> {
    const repository = await this.getRoleRepository(entrepriseId);

    const utilisateur = await repository.manager
      .getRepository(User)
      .findOne({
        where: {
          id: userId,
          entrepriseId,
          estActif: true,
        },
        relations: {
          role: true,
        },
      });

    if (!utilisateur || !utilisateur.role) {
      throw new ForbiddenException(
        'Utilisateur ou rôle introuvable.',
      );
    }

    return utilisateur.role.permissions ?? [];
  }

  // Vérifie que les permissions existent.
  private validatePermissions(permissions: string[]) {
    const permissionsAutorisees = AVAILABLE_PERMISSIONS.map(
      (permission) => permission.code,
    );

    const permissionsInvalides = permissions.filter(
      (permission) =>
        !permissionsAutorisees.includes(
          permission as (typeof permissionsAutorisees)[number],
        ),
    );

    if (permissionsInvalides.length > 0) {
      throw new BadRequestException(
        `Permissions inconnues : ${permissionsInvalides.join(', ')}`,
      );
    }
  }

  // Empêche l'attribution de permissions supérieures à celles de l'utilisateur.
  private validateAssignablePermissions(
    permissionsDemandees: string[],
    permissionsUtilisateur: string[],
  ) {
    // L'administrateur disposant de toutes les permissions peut les attribuer.
    if (permissionsUtilisateur.includes('*')) {
      return;
    }

    const permissionsInterdites = permissionsDemandees.filter(
      (permission) => !permissionsUtilisateur.includes(permission),
    );

    if (permissionsInterdites.length > 0) {
      throw new ForbiddenException(
        `Vous ne pouvez pas attribuer ces permissions : ${permissionsInterdites.join(', ')}`,
      );
    }
  }

  // Convertit les erreurs de doublons en erreur HTTP 409.
  private handleDatabaseError(error: unknown): never {
    if (
      error instanceof QueryFailedError &&
      (error as any).driverError?.code === 'ER_DUP_ENTRY'
    ) {
      throw new ConflictException(
        'Un rôle avec ce code existe déjà.',
      );
    }

    throw error;
  }

  // Liste les rôles de l'entreprise.
  async findAll(entrepriseId: string) {
    const repository = await this.getRoleRepository(entrepriseId);

    return repository.find({
      order: {
        nom: 'ASC',
      },
    });
  }

  // Récupère un rôle par son identifiant.
  async findById(id: string, entrepriseId: string) {
    const repository = await this.getRoleRepository(entrepriseId);

    const role = await repository.findOne({
      where: { id },
    });

    if (!role) {
      throw new NotFoundException('Rôle introuvable.');
    }

    return role;
  }

  // Retourne les permissions disponibles.
  getAvailablePermissions() {
    return AVAILABLE_PERMISSIONS;
  }

  // Crée un rôle personnalisé.
  async create(
    entrepriseId: string,
    userId: string,
    dto: CreateRoleDto,
  ) {
    const repository = await this.getRoleRepository(entrepriseId);

    const permissionsUtilisateur = await this.getUserPermissions(
      entrepriseId,
      userId,
    );

    const code = dto.code.trim().toUpperCase();

    const roleExistant = await repository.findOne({
      where: { code },
    });

    if (roleExistant) {
      throw new ConflictException(
        'Un rôle avec ce code existe déjà.',
      );
    }

    this.validatePermissions(dto.permissions);

    this.validateAssignablePermissions(
      dto.permissions,
      permissionsUtilisateur,
    );

    const nouveauRole = repository.create({
      nom: dto.nom.trim(),
      code,
      description: dto.description?.trim(),
      permissions: dto.permissions,
      isSystem: false,
    });

    try {
      return await repository.save(nouveauRole);
    } catch (error) {
      this.handleDatabaseError(error);
    }
  }

  // Modifie un rôle personnalisé.
  async update(
    id: string,
    entrepriseId: string,
    userId: string,
    dto: UpdateRoleDto,
  ) {
    const repository = await this.getRoleRepository(entrepriseId);

    const role = await repository.findOne({
      where: { id },
    });

    if (!role) {
      throw new NotFoundException('Rôle introuvable.');
    }

    if (role.isSystem) {
      throw new BadRequestException(
        'Les rôles système ne peuvent pas être modifiés.',
      );
    }

    const code = dto.code?.trim().toUpperCase();

    if (code && code !== role.code) {
      const roleExistant = await repository.findOne({
        where: { code },
      });

      if (roleExistant) {
        throw new ConflictException(
          'Un rôle avec ce code existe déjà.',
        );
      }
    }

    if (dto.permissions !== undefined) {
      const permissionsUtilisateur = await this.getUserPermissions(
        entrepriseId,
        userId,
      );

      this.validatePermissions(dto.permissions);

      this.validateAssignablePermissions(
        dto.permissions,
        permissionsUtilisateur,
      );
    }

    if (dto.nom !== undefined) {
      role.nom = dto.nom.trim();
    }

    if (code !== undefined) {
      role.code = code;
    }

    if (dto.description !== undefined) {
      role.description = dto.description.trim();
    }

    if (dto.permissions !== undefined) {
      role.permissions = dto.permissions;
    }

    try {
      return await repository.save(role);
    } catch (error) {
      this.handleDatabaseError(error);
    }
  }

  // Supprime un rôle personnalisé.
  async remove(id: string, entrepriseId: string) {
    const repository = await this.getRoleRepository(entrepriseId);

    const role = await repository.findOne({
      where: { id },
    });

    if (!role) {
      throw new NotFoundException('Rôle introuvable.');
    }

    if (role.isSystem) {
      throw new BadRequestException(
        'Les rôles système ne peuvent pas être supprimés.',
      );
    }

    const utilisateurs = await repository.manager
      .getRepository(User)
      .count({
        where: {
          role: { id },
          entrepriseId,
        },
      });

    if (utilisateurs > 0) {
      throw new BadRequestException(
        'Impossible de supprimer ce rôle : des utilisateurs y sont encore affectés.',
      );
    }

    await repository.remove(role);

    return {
      message: 'Rôle supprimé avec succès.',
    };
  }
}