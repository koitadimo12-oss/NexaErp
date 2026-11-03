import { Module } from '@nestjs/common';

// Le module Roles gère les rôles propres aux bases tenant.
// Les rôles sont manipulés dynamiquement via TenantConnectionService.
@Module({
  imports: [],
  providers: [],
  exports: [],
})
export class RolesModule {}
