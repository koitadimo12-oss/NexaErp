import { SetMetadata } from '@nestjs/common';

// Identifiant des permissions exigées par une route.
export const REQUIRED_PERMISSIONS = 'required_permissions';

// Définit les permissions nécessaires pour accéder à une route.
export const RequirePermissions = (...permissions: string[]) =>
  SetMetadata(REQUIRED_PERMISSIONS, permissions);