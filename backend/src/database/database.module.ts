import { Global, Module } from '@nestjs/common';

import { TenantConnectionService } from './tenant-connection.service';
import { TenantProvisioningService } from './services/tenant-provisioning.service';

@Global()
@Module({
  providers: [
    TenantConnectionService,
    TenantProvisioningService,
  ],
  exports: [
    TenantConnectionService,
    TenantProvisioningService,
  ],
})
export class DatabaseModule {}