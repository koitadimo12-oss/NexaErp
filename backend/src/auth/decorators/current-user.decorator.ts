import {
  createParamDecorator,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';

// Représente les informations de l'utilisateur connecté.
export interface CurrentUserData {
  id: string;
  email: string;
  entrepriseId: string;
}

// Récupère l'utilisateur authentifié depuis la requête HTTP.
export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): CurrentUserData => {
    const request = context.switchToHttp().getRequest<{
      user?: CurrentUserData;
    }>();

    if (!request.user) {
      throw new UnauthorizedException('Utilisateur non authentifié.');
    }

    return request.user;
  },
);