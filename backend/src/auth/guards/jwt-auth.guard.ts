
import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

// Protège les routes qui nécessitent une authentification JWT.
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}

