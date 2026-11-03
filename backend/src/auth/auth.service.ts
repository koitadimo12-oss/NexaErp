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
import { Company } from '../companies/company.entity';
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

  // Génère un token JWT pour l'utilisateur.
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
    // Vérifie si l'identifiant de l'entreprise existe déjà.
    const entrepriseExistante = await this.companyRepository.findOneBy({
      slug: registerDto.slugEntreprise,
    });

    if (entrepriseExistante) {
      throw new ConflictException(
        'Cet identifiant d’entreprise est déjà utilisé.',
      );
    }

    // Prépare le mot de passe avec Argon2id.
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

      // Enregistre l'entreprise dans la base centrale.
      const entreprise = this.companyRepository.create({
        name: registerDto.nomEntreprise,
        slug: registerDto.slugEntreprise,
        databaseName,
      });

      const nouvelleEntreprise =
        await this.companyRepository.save(entreprise);

      entrepriseId = nouvelleEntreprise.id;

      // Récupère la connexion à la base de cette entreprise.
      const tenantConnection =
        await this.tenantConnectionService.getConnection(databaseName);

      // Crée le rôle administrateur et le premier utilisateur.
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

      // Génère le token après la création du compte.
      const token = await this.genererToken(utilisateur);

      return {
        message: 'Entreprise et compte administrateur créés avec succès.',
        access_token: token,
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

      throw new InternalServerErrorException(
        'Impossible de finaliser la création de votre entreprise.',
      );
    }
  }

  // Connexion : recherche l'entreprise puis son utilisateur.
  async login(loginDto: LoginDto) {
    // Recherche l'entreprise dans la base centrale.
    const entreprise = await this.companyRepository.findOneBy({
      slug: loginDto.slugEntreprise,
      isActive: true,
    });

    if (!entreprise) {
      throw new UnauthorizedException('Identifiants incorrects.');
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

    // Vérifie si le compte est actif.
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

    // Génère le token JWT.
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