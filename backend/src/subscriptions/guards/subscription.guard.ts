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
  SubscriptionStatus,
} from '../../companies/company.entity';

import { REQUIRE_ACTIVE_SUBSCRIPTION } from '../decorators/require-active-subscription.decorator';

@Injectable()
export class SubscriptionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,

    @InjectRepository(Company, 'central')
    private readonly companyRepository: Repository<Company>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Vérifie si la route nécessite un abonnement actif.
    const abonnementObligatoire = this.reflector.getAllAndOverride<boolean>(
      REQUIRE_ACTIVE_SUBSCRIPTION,
      [context.getHandler(), context.getClass()],
    );

    if (!abonnementObligatoire) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const utilisateur = request.user;

    if (!utilisateur?.entrepriseId) {
      throw new UnauthorizedException('Authentification requise.');
    }

    // Récupère l'entreprise dans la base centrale.
    const entreprise = await this.companyRepository.findOne({
      where: { id: utilisateur.entrepriseId },
    });

    if (!entreprise) {
      throw new UnauthorizedException('Entreprise introuvable.');
    }

    // Bloque les entreprises suspendues ou désactivées.
    if (
      entreprise.status !== CompanyStatus.ACTIVE ||
      !entreprise.isActive
    ) {
      throw new ForbiddenException(
        'Votre entreprise ne peut pas effectuer cette opération.',
      );
    }

    const maintenant = new Date();

    // Vérifie la validité de l'essai gratuit.
    if (entreprise.subscriptionStatus === SubscriptionStatus.TRIAL) {
      const dateFinEssai = entreprise.trialEndsAt
        ? new Date(entreprise.trialEndsAt)
        : null;

      if (
        !dateFinEssai ||
        Number.isNaN(dateFinEssai.getTime()) ||
        maintenant >= dateFinEssai
      ) {
        await this.companyRepository.update(
          { id: entreprise.id },
          { subscriptionStatus: SubscriptionStatus.EXPIRED },
        );

        throw new ForbiddenException(
          'Votre période d’essai est terminée. Un abonnement payant est nécessaire pour retrouver toutes les fonctionnalités.',
        );
      }

      return true;
    }

    // Vérifie la validité de l'abonnement payant.
    if (entreprise.subscriptionStatus === SubscriptionStatus.ACTIVE) {
      const dateFinAbonnement = entreprise.subscriptionEndsAt
        ? new Date(entreprise.subscriptionEndsAt)
        : null;

      if (
        !dateFinAbonnement ||
        Number.isNaN(dateFinAbonnement.getTime()) ||
        maintenant >= dateFinAbonnement
      ) {
        await this.companyRepository.update(
          { id: entreprise.id },
          { subscriptionStatus: SubscriptionStatus.EXPIRED },
        );

        throw new ForbiddenException(
          'Votre abonnement est terminé. Consultez votre espace abonnement pour renouveler votre accès.',
        );
      }

      return true;
    }

    // Bloque les entreprises sans abonnement valide.
    throw new ForbiddenException(
      'Votre période d’essai ou votre abonnement est terminé. Consultez votre espace abonnement pour retrouver les fonctionnalités.',
    );
  }
}