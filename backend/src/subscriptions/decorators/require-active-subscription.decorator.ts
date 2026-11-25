import { SetMetadata } from '@nestjs/common';

// Indique qu'une route nécessite un abonnement actif.
export const REQUIRE_ACTIVE_SUBSCRIPTION =
  'require_active_subscription';

export const RequireActiveSubscription = () =>
  SetMetadata(REQUIRE_ACTIVE_SUBSCRIPTION, true);