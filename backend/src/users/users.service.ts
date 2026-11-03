import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';

import { Company } from '../companies/company.entity';
import { User } from './user.entity';
import { TenantConnectionService } from '../database/tenant-connection.service';

@Injectable()
export class UsersService {
  constructor(
    // Accès aux informations des entreprises dans la base centrale.
    @InjectRepository(Company, 'central')
    private readonly companyRepository: Repository<Company>,

    // Gestionnaire des connexions multi-tenant dynamiques.
    private readonly tenantConnectionService: TenantConnectionService,
  ) {}

  // Récupère la connexion à la base tenant associée à une entreprise.
  private async getTenantConnection(entrepriseId: string): Promise<DataSource> {
    const entreprise = await this.companyRepository.findOneBy({
      id: entrepriseId,
      isActive: true,
    });

    if (!entreprise) {
      throw new UnauthorizedException('Entreprise introuvable ou inactive.');
    }

    return this.tenantConnectionService.getConnection(entreprise.databaseName);
  }

  // Récupère le repository User propre à la base de données de l'entreprise.
  async getUserRepository(entrepriseId: string): Promise<Repository<User>> {
    const connection = await this.getTenantConnection(entrepriseId);
    return connection.getRepository(User);
  }

  // Récupère le profil d'un utilisateur au sein de son entreprise.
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
      throw new NotFoundException('Utilisateur introuvable dans cette entreprise.');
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

  // Liste l'ensemble des utilisateurs appartenant à l'entreprise.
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

  // Recherche un utilisateur spécifique par son identifiant au sein de son entreprise.
  async findById(userId: string, entrepriseId: string) {
    return this.findProfile(userId, entrepriseId);
  }
}
