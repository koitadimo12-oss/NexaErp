import {
  Controller,
  Get,
  Param,
  UseGuards,
} from '@nestjs/common';

import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { CurrentUserData } from '../auth/decorators/current-user.decorator';

// Contrôleur protégé par JWT pour la gestion des utilisateurs d'une entreprise.
@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // Récupère les informations de l'utilisateur actuellement authentifié.
  @Get('me')
  getProfile(@CurrentUser() user: CurrentUserData) {
    return this.usersService.findProfile(user.id, user.entrepriseId);
  }

  // Liste tous les utilisateurs appartenant à l'entreprise du compte connecté.
  @Get()
  findAll(@CurrentUser() user: CurrentUserData) {
    return this.usersService.findAll(user.entrepriseId);
  }

  // Récupère un utilisateur spécifique par son identifiant au sein de l'entreprise.
  @Get(':id')
  findById(
    @CurrentUser() user: CurrentUserData,
    @Param('id') id: string,
  ) {
    return this.usersService.findById(id, user.entrepriseId);
  }
}
