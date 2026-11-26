import ExploreRegistryLayout from '@/layouts/exploreRegistryLayout';
import { EXPLORE_REGISTRIES_ROUTE_WITH_TYPE } from '@/route-names';

export default function ExploreRegistries() {
  return (
    <ExploreRegistryLayout
      route={EXPLORE_REGISTRIES_ROUTE_WITH_TYPE}
      registryType="guest"
    />
  );
}
