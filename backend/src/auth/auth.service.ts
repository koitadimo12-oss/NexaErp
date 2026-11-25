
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
import {
  Company,
  CompanyStatus,
  SubscriptionStatus,
} from '../companies/company.entity';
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

  // Inscription : crée une entreprise, son administrateur et son essai gratuit.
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

      // Démarre l'essai gratuit de 30 jours.
      const trialStartedAt = new Date();
      const trialEndsAt = new Date(trialStartedAt);
      trialEndsAt.setDate(trialEndsAt.getDate() + 30);

      // Enregistre l'entreprise active et son essai gratuit.
      const entreprise = this.companyRepository.create({
        name: registerDto.nomEntreprise,
        slug: registerDto.slugEntreprise,
        databaseName,
        status: CompanyStatus.ACTIVE,
        isActive: true,
        subscriptionStatus: SubscriptionStatus.TRIAL,
        trialStartedAt,
        trialEndsAt,
        activatedAt: trialStartedAt,
      });

      const nouvelleEntreprise =
        await this.companyRepository.save(entreprise);

      entrepriseId = nouvelleEntreprise.id;

      // Récupère la connexion à la base de cette entreprise.
      const tenantConnection =
        await this.tenantConnectionService.getConnection(databaseName);

      // Crée les rôles et le premier utilisateur.
      const utilisateur = await tenantConnection.transaction(
        async (manager) => {
          const roleRepository = manager.getRepository(Role);
          const utilisateurRepository = manager.getRepository(User);

          // Crée le rôle ADMIN.
          const roleAdmin = roleRepository.create({
            nom: 'Administrateur',
            code: 'ADMIN',
            description: 'Administrateur de l’entreprise',
            permissions: ['*'],
            isSystem: true,
          });

          const roleEnregistre = await roleRepository.save(roleAdmin);

          // Crée les rôles standards de l'entreprise.
          const rolesParDefaut = [
            {
              nom: 'Gérant',
              code: 'GERANT',
              description: 'Gestion générale de l’entreprise.',
              permissions: [
                'users.read',
                'roles.read',

                'clients.read',
                'clients.create',
                'clients.update',
                'clients.delete',

                'fournisseurs.read',
                'fournisseurs.create',
                'fournisseurs.update',

                'achats.read',
                'achats.create',
                'achats.update',
              ],
              isSystem: false,
            },
            {
              nom: 'Comptable',
              code: 'COMPTABLE',
              description:
                'Gestion comptable des clients, fournisseurs et achats.',
              permissions: [
                'clients.read',
                'fournisseurs.read',
                'achats.read',
                'achats.create',
              ],
              isSystem: false,
            },
            {
              nom: 'Commercial',
              code: 'COMMERCIAL',
              description: 'Gestion commerciale des clients.',
              permissions: [
                'clients.read',
                'clients.create',
                'clients.update',
                'fournisseurs.read',
              ],
              isSystem: false,
            },
          ];

          const nouveauxRoles = rolesParDefaut.map((role) =>
            roleRepository.create(role),
          );

          await roleRepository.save(nouveauxRoles);

          // Crée le premier utilisateur avec le rôle ADMIN.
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

      // Génère le JWT immédiatement après l'inscription.
      const token = await this.genererToken(utilisateur);

      return {
        message: 'Inscription réussie. Votre essai gratuit de 30 jours commence.',
        access_token: token,
        utilisateur: {
          id: utilisateur.id,
          prenom: utilisateur.prenom,
          nom: utilisateur.nom,
          email: utilisateur.email,
          entrepriseId: utilisateur.entrepriseId,
          role: 'ADMIN',
        },
        entreprise: {
          id: nouvelleEntreprise.id,
          nom: nouvelleEntreprise.name,
          slug: nouvelleEntreprise.slug,
          status: nouvelleEntreprise.status,
        },
        abonnement: {
          statut: nouvelleEntreprise.subscriptionStatus,
          dateDebutEssai: nouvelleEntreprise.trialStartedAt,
          dateFinEssai: nouvelleEntreprise.trialEndsAt,
          accesLimite: false,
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

    // Vérifie si l'essai gratuit est expiré.
    if (
      entreprise.subscriptionStatus === SubscriptionStatus.TRIAL &&
      entreprise.trialEndsAt &&
      new Date() >= new Date(entreprise.trialEndsAt)
    ) {
      entreprise.subscriptionStatus = SubscriptionStatus.EXPIRED;
      await this.companyRepository.save(entreprise);
    }

    // Vérifie uniquement le statut administratif de l'entreprise.
    if (
      entreprise.status !== CompanyStatus.ACTIVE ||
      !entreprise.isActive
    ) {
      throw new UnauthorizedException(
        'Votre entreprise n’est pas autorisée à accéder à NexaERP.',
      );
    }

    // Vérifie que l'abonnement permet la connexion.
    if (
      entreprise.subscriptionStatus !== SubscriptionStatus.TRIAL &&
      entreprise.subscriptionStatus !== SubscriptionStatus.ACTIVE &&
      entreprise.subscriptionStatus !== SubscriptionStatus.EXPIRED
    ) {
      throw new UnauthorizedException(
        'Votre entreprise ne dispose pas d’un abonnement autorisant l’accès.',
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
      abonnement: {
        statut: entreprise.subscriptionStatus,
        dateFinEssai: entreprise.trialEndsAt,
        accesLimite:
          entreprise.subscriptionStatus === SubscriptionStatus.EXPIRED,
      },
    };
  }
}