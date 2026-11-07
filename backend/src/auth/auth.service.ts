import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as argon2 from 'argon2';

import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

import { User } from '../users/user.entity';
import { Company, CompanyStatus } from '../companies/company.entity';
import { Role } from '../roles/role.entity';

import { TenantConnectionService } from '../database/tenant-connection.service';
import { TenantProvisioningService } from '../database/services/tenant-provisioning.service';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,

    @InjectRepository(Company, 'central')
    private readonly companyRepository: Repository<Company>,

    private readonly tenantConnectionService: TenantConnectionService,
    private readonly tenantProvisioningService: TenantProvisioningService,
  ) {}

  // Génère un token JWT pour un utilisateur connecté.
  private async genererToken(utilisateur: User) {
    const payload = {
      sub: utilisateur.id,
      email: utilisateur.email,
      entrepriseId: utilisateur.entrepriseId,
    };

    return this.jwtService.signAsync(payload, {
      secret: this.configService.getOrThrow<string>('JWT_SECRET'),
      expiresIn: this.configService.getOrThrow<string>(
        'JWT_EXPIRES_IN',
      ) as '1d',
    });
  }

  // Inscription : crée une entreprise et son administrateur.
  async register(registerDto: RegisterDto) {
    const entrepriseExistante = await this.companyRepository.findOneBy({
      slug: registerDto.slugEntreprise,
    });

    if (entrepriseExistante) {
      throw new ConflictException(
        'Cet identifiant d’entreprise est déjà utilisé.',
      );
    }

    // Hache le mot de passe avec Argon2id.
    const motDePasseHache = await argon2.hash(
      registerDto.motDePasse,
      {
        type: argon2.argon2id,
      },
    );

    let databaseName: string | null = null;
    let entrepriseId: string | null = null;

    try {
      // Crée la base indépendante et applique ses migrations.
      databaseName =
        await this.tenantProvisioningService.provisionnerBaseEntreprise(
          registerDto.slugEntreprise,
        );

      // Enregistre l'entreprise en attente de validation.
      const entreprise = this.companyRepository.create({
        name: registerDto.nomEntreprise,
        slug: registerDto.slugEntreprise,
        databaseName,
        status: CompanyStatus.PENDING,
        isActive: false,
      });

      const nouvelleEntreprise =
        await this.companyRepository.save(entreprise);

      entrepriseId = nouvelleEntreprise.id;

      // Récupère la connexion à la base de cette entreprise.
      const tenantConnection =
        await this.tenantConnectionService.getConnection(databaseName);

      // Crée le rôle ADMIN et le premier utilisateur.
      const utilisateur = await tenantConnection.transaction(
        async (manager) => {
          const roleRepository = manager.getRepository(Role);
          const utilisateurRepository = manager.getRepository(User);

          const roleAdmin = roleRepository.create({
            nom: 'Administrateur',
            code: 'ADMIN',
            description: 'Administrateur de l’entreprise',
            permissions: ['*'],
            isSystem: true,
          });

          const roleEnregistre = await roleRepository.save(roleAdmin);

          const nouvelUtilisateur = utilisateurRepository.create({
            prenom: registerDto.prenom,
            nom: registerDto.nom,
            email: registerDto.email,
            motDePasse: motDePasseHache,
            entrepriseId: nouvelleEntreprise.id,
            role: roleEnregistre,
          });

          return utilisateurRepository.save(nouvelUtilisateur);
        },
      );

      // Aucun JWT n'est délivré pendant l'inscription.
      return {
        message:
          'Inscription réussie. Votre entreprise est en attente de validation.',
        entreprise: {
          id: nouvelleEntreprise.id,
          nom: nouvelleEntreprise.name,
          slug: nouvelleEntreprise.slug,
          status: nouvelleEntreprise.status,
        },
        utilisateur: {
          id: utilisateur.id,
          prenom: utilisateur.prenom,
          nom: utilisateur.nom,
          email: utilisateur.email,
          entrepriseId: utilisateur.entrepriseId,
          role: 'ADMIN',
        },
      };
    } catch (error) {
      // Supprime l'entreprise centrale si elle a été créée.
      if (entrepriseId) {
        try {
          await this.companyRepository.delete({
            id: entrepriseId,
          });
        } catch (cleanupError) {
          this.logger.error(
            `Impossible de supprimer l'entreprise centrale : ${entrepriseId}`,
          );
        }
      }

      // Ferme la connexion et supprime la base tenant.
      if (databaseName) {
        try {
          await this.tenantProvisioningService.supprimerBaseEntreprise(
            databaseName,
          );
        } catch (cleanupError) {
          this.logger.error(
            `Impossible de nettoyer la base tenant : ${databaseName}`,
          );
        }
      }

      this.logger.error(
        'Échec de la création de l’entreprise.',
        error instanceof Error ? error.stack : undefined,
      );

      throw new InternalServerErrorException(
        'Impossible de finaliser la création de votre entreprise.',
      );
    }
  }

  // Connexion : vérifie l'entreprise et son utilisateur.
  async login(loginDto: LoginDto) {
    // Recherche l'entreprise dans la base centrale.
    const entreprise = await this.companyRepository.findOneBy({
      slug: loginDto.slugEntreprise,
    });

    if (!entreprise) {
      throw new UnauthorizedException('Identifiants incorrects.');
    }

    // Seules les entreprises validées peuvent se connecter.
    if (
      entreprise.status !== CompanyStatus.ACTIVE ||
      !entreprise.isActive
    ) {
      throw new UnauthorizedException(
        'Votre entreprise n’est pas encore autorisée à accéder à NexaERP.',
      );
    }

    // Ouvre la base de données de l'entreprise.
    const tenantConnection =
      await this.tenantConnectionService.getConnection(
        entreprise.databaseName,
      );

    // Recherche l'utilisateur dans sa base tenant.
    const utilisateur = await tenantConnection
      .getRepository(User)
      .createQueryBuilder('utilisateur')
      .addSelect('utilisateur.motDePasse')
      .innerJoinAndSelect('utilisateur.role', 'role')
      .where('utilisateur.email = :email', {
        email: loginDto.email,
      })
      .andWhere('utilisateur.entrepriseId = :entrepriseId', {
        entrepriseId: entreprise.id,
      })
      .getOne();

    if (!utilisateur) {
      throw new UnauthorizedException('Identifiants incorrects.');
    }

    // Vérifie si le compte utilisateur est actif.
    if (!utilisateur.estActif) {
      throw new UnauthorizedException(
        'Ce compte utilisateur est désactivé.',
      );
    }

    // Vérifie le mot de passe avec Argon2id.
    const motDePasseValide = await argon2.verify(
      utilisateur.motDePasse,
      loginDto.motDePasse,
    );

    if (!motDePasseValide) {
      throw new UnauthorizedException('Identifiants incorrects.');
    }

    // Génère le JWT uniquement après toutes les vérifications.
    const token = await this.genererToken(utilisateur);

    return {
      message: 'Connexion réussie.',
      access_token: token,
      utilisateur: {
        id: utilisateur.id,
        prenom: utilisateur.prenom,
        nom: utilisateur.nom,
        email: utilisateur.email,
        entrepriseId: utilisateur.entrepriseId,
        role: utilisateur.role.code,
      },
    };
  }
}