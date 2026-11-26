import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';

import { UpdateUserDto } from './dto/update-user.dto';
import { CreateUserDto } from './dto/create-user.dto';

import { Company } from '../companies/company.entity';
import { User } from './user.entity';
import { TenantConnectionService } from '../database/tenant-connection.service';

import * as argon2 from 'argon2';
import { Role } from '../roles/role.entity';

@Injectable()
export class UsersService {
  constructor(
    // Accès aux informations des entreprises dans la base centrale.
    @InjectRepository(Company, 'central')
    private readonly companyRepository: Repository<Company>,

    // Gestion des connexions multi-tenant.
    private readonly tenantConnectionService: TenantConnectionService,
  ) {}

  // Récupère la connexion à la base tenant.
  private async getTenantConnection(
    entrepriseId: string,
  ): Promise<DataSource> {
    const entreprise = await this.companyRepository.findOneBy({
      id: entrepriseId,
      isActive: true,
    });

    if (!entreprise) {
      throw new UnauthorizedException(
        'Entreprise introuvable ou inactive.',
      );
    }

    return this.tenantConnectionService.getConnection(
      entreprise.databaseName,
    );
  }

  // Récupère le repository User de l'entreprise.
  async getUserRepository(
    entrepriseId: string,
  ): Promise<Repository<User>> {
    const connection = await this.getTenantConnection(entrepriseId);
    return connection.getRepository(User);
  }

  // Vérifie les permissions avant toute attribution de rôle.
  private async checkRolePermissions(
    userRepository: Repository<User>,
    actorId: string,
    entrepriseId: string,
    targetRole: Role,
  ): Promise<void> {
    const actor = await userRepository.findOne({
      where: {
        id: actorId,
        entrepriseId,
        estActif: true,
      },
      relations: {
        role: true,
      },
    });

    if (!actor || !actor.role) {
      throw new ForbiddenException(
        'Impossible de vérifier les permissions de cet utilisateur.',
      );
    }

    const actorPermissions = actor.role.permissions ?? [];
    const targetPermissions = targetRole.permissions ?? [];

    // Empêche l'attribution d'un rôle administrateur.
    if (targetPermissions.includes('*')) {
      throw new ForbiddenException(
        'Vous ne pouvez pas attribuer un rôle administrateur.',
      );
    }

    // Un administrateur peut attribuer les rôles inférieurs.
    if (actorPermissions.includes('*')) {
      return;
    }

    // Empêche toute élévation de privilèges.
    const possedeToutesLesPermissions = targetPermissions.every(
      (permission) => actorPermissions.includes(permission),
    );

    if (!possedeToutesLesPermissions) {
      throw new ForbiddenException(
        'Vous ne pouvez pas attribuer un rôle contenant des permissions que vous ne possédez pas.',
      );
    }
  }

  // Récupère le profil d'un utilisateur.
  async findProfile(userId: string, entrepriseId: string) {
    const userRepository = await this.getUserRepository(entrepriseId);

    const utilisateur = await userRepository.findOne({
      where: {
        id: userId,
        entrepriseId,
      },
      relations: {
        role: true,
      },
    });

    if (!utilisateur) {
      throw new NotFoundException(
        'Utilisateur introuvable dans cette entreprise.',
      );
    }

    return {
      id: utilisateur.id,
      prenom: utilisateur.prenom,
      nom: utilisateur.nom,
      email: utilisateur.email,
      telephone: utilisateur.telephone,
      estActif: utilisateur.estActif,
      entrepriseId: utilisateur.entrepriseId,
      role: utilisateur.role
        ? {
            id: utilisateur.role.id,
            nom: utilisateur.role.nom,
            code: utilisateur.role.code,
            permissions: utilisateur.role.permissions,
          }
        : null,
      dateCreation: utilisateur.dateCreation,
    };
  }

  // Liste les utilisateurs de l'entreprise.
  async findAll(entrepriseId: string) {
    const userRepository = await this.getUserRepository(entrepriseId);

    const utilisateurs = await userRepository.find({
      where: {
        entrepriseId,
      },
      relations: {
        role: true,
      },
      order: {
        dateCreation: 'ASC',
      },
    });

    return utilisateurs.map((u) => ({
      id: u.id,
      prenom: u.prenom,
      nom: u.nom,
      email: u.email,
      telephone: u.telephone,
      estActif: u.estActif,
      entrepriseId: u.entrepriseId,
      role: u.role
        ? {
            id: u.role.id,
            nom: u.role.nom,
            code: u.role.code,
          }
        : null,
      dateCreation: u.dateCreation,
    }));
  }

  // Recherche un utilisateur par son identifiant.
  async findById(userId: string, entrepriseId: string) {
    return this.findProfile(userId, entrepriseId);
  }

  // Crée un utilisateur dans l'entreprise.
  async create(
    entrepriseId: string,
    dto: CreateUserDto,
    actorId: string,
  ) {
    const userRepository = await this.getUserRepository(entrepriseId);

    // Vérifie si l'adresse e-mail est déjà utilisée.
    const utilisateurExistant = await userRepository.findOne({
      where: {
        email: dto.email,
      },
    });

    if (utilisateurExistant) {
      throw new ConflictException(
        'Cette adresse e-mail est déjà utilisée.',
      );
    }

    // Vérifie que le rôle existe.
    const roleRepository = userRepository.manager.getRepository(Role);

    const role = await roleRepository.findOne({
      where: {
        id: dto.roleId,
      },
    });

    if (!role) {
      throw new NotFoundException('Rôle introuvable.');
    }

    // Empêche l'attribution d'un rôle système.
    if (role.isSystem) {
      throw new BadRequestException(
        'Un rôle système ne peut pas être attribué à un nouvel utilisateur.',
      );
    }

    // Vérifie les permissions de l'acteur.
    await this.checkRolePermissions(
      userRepository,
      actorId,
      entrepriseId,
      role,
    );

    // Hache le mot de passe avec Argon2id.
    const motDePasseHache = await argon2.hash(dto.motDePasse, {
      type: argon2.argon2id,
    });

    // Prépare le nouvel utilisateur.
    const nouvelUtilisateur = userRepository.create({
      prenom: dto.prenom,
      nom: dto.nom,
      email: dto.email,
      motDePasse: motDePasseHache,
      telephone: dto.telephone,
      entrepriseId,
      role,
    });

    const utilisateurEnregistre = await userRepository.save(
      nouvelUtilisateur,
    );

    return {
      message: 'Utilisateur créé avec succès.',
      utilisateur: {
        id: utilisateurEnregistre.id,
        prenom: utilisateurEnregistre.prenom,
        nom: utilisateurEnregistre.nom,
        email: utilisateurEnregistre.email,
        telephone: utilisateurEnregistre.telephone,
        entrepriseId: utilisateurEnregistre.entrepriseId,
        role: {
          id: role.id,
          nom: role.nom,
          code: role.code,
        },
        dateCreation: utilisateurEnregistre.dateCreation,
      },
    };
  }

  // Modifie les informations d'un utilisateur.
  async update(
    userId: string,
    entrepriseId: string,
    dto: UpdateUserDto,
    actorId: string,
  ) {
    const userRepository = await this.getUserRepository(entrepriseId);

    // Vérifie que l'utilisateur appartient à l'entreprise.
    const utilisateur = await userRepository.findOne({
      where: {
        id: userId,
        entrepriseId,
      },
      relations: {
        role: true,
      },
    });

    if (!utilisateur) {
      throw new NotFoundException('Utilisateur introuvable.');
    }

    // Vérifie si le nouvel e-mail est déjà utilisé.
    if (dto.email && dto.email !== utilisateur.email) {
      const emailExistant = await userRepository.findOne({
        where: {
          email: dto.email,
        },
      });

      if (emailExistant) {
        throw new ConflictException(
          'Cette adresse e-mail est déjà utilisée.',
        );
      }
    }

    // Vérifie le nouveau rôle si un changement est demandé.
    if (dto.roleId) {
      const roleRepository = userRepository.manager.getRepository(Role);

      const role = await roleRepository.findOne({
        where: {
          id: dto.roleId,
        },
      });

      if (!role) {
        throw new NotFoundException('Rôle introuvable.');
      }

      if (role.isSystem) {
        throw new BadRequestException(
          'Un rôle système ne peut pas être attribué à un utilisateur.',
        );
      }

      // Vérifie les permissions de l'acteur.
      await this.checkRolePermissions(
        userRepository,
        actorId,
        entrepriseId,
        role,
      );

      utilisateur.role = role;
    }

    // Met à jour uniquement les champs fournis.
    if (dto.prenom !== undefined) utilisateur.prenom = dto.prenom;
    if (dto.nom !== undefined) utilisateur.nom = dto.nom;
    if (dto.email !== undefined) utilisateur.email = dto.email;
    if (dto.telephone !== undefined) {
      utilisateur.telephone = dto.telephone;
    }

    // Hache le nouveau mot de passe.
    if (dto.motDePasse) {
      utilisateur.motDePasse = await argon2.hash(dto.motDePasse, {
        type: argon2.argon2id,
      });
    }

    const utilisateurModifie = await userRepository.save(utilisateur);

    return {
      message: 'Utilisateur modifié avec succès.',
      utilisateur: {
        id: utilisateurModifie.id,
        prenom: utilisateurModifie.prenom,
        nom: utilisateurModifie.nom,
        email: utilisateurModifie.email,
        telephone: utilisateurModifie.telephone,
        entrepriseId: utilisateurModifie.entrepriseId,
        role: utilisateurModifie.role
          ? {
              id: utilisateurModifie.role.id,
              nom: utilisateurModifie.role.nom,
              code: utilisateurModifie.role.code,
            }
          : null,
        dateCreation: utilisateurModifie.dateCreation,
      },
    };
  }

  // Supprime un utilisateur de l'entreprise.
  async remove(
    userId: string,
    entrepriseId: string,
    currentUserId: string,
  ) {
    const userRepository = await this.getUserRepository(entrepriseId);

    // Empêche la suppression de son propre compte.
    if (userId === currentUserId) {
      throw new BadRequestException(
        'Vous ne pouvez pas supprimer votre propre compte.',
      );
    }

    // Vérifie que l'utilisateur appartient à l'entreprise.
    const utilisateur = await userRepository.findOne({
      where: {
        id: userId,
        entrepriseId,
      },
      relations: {
        role: true,
      },
    });

    if (!utilisateur) {
      throw new NotFoundException('Utilisateur introuvable.');
    }

    // Protège les utilisateurs ayant un rôle système.
    if (utilisateur.role?.isSystem) {
      throw new BadRequestException(
        'Un utilisateur avec un rôle système ne peut pas être supprimé.',
      );
    }

    await userRepository.remove(utilisateur);

    return {
      message: 'Utilisateur supprimé avec succès.',
    };
  }
}