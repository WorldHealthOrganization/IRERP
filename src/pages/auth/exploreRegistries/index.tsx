import ExploreRegistryLayout from '@/layouts/exploreRegistryLayout';
import { AUTH_EXPLORE_REGISTRIES_ROUTE_WITH_TYPE } from '@/route-names';

export default function AuthExploreRegistries() {
  return (
    <ExploreRegistryLayout route={AUTH_EXPLORE_REGISTRIES_ROUTE_WITH_TYPE} />
  );
}
