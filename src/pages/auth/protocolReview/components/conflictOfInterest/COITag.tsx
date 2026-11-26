import Translation from '@components/Translation';
import { Badge } from '@mantine/core';

const DECLARED_COI = ['yes', 'not_sure', 'not sure'];

export function hasDeclaredCOI(value?: string | null) {
  return DECLARED_COI.includes(String(value ?? '').toLowerCase());
}

export default function COITag() {
  return (
    <Badge size="sm" variant="light" color="orange">
      <Translation tkey="protocolReview.tabs.summary.conflictOfInterest.coiTag" />
    </Badge>
  );
}
