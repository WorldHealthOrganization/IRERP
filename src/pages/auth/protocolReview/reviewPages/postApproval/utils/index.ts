import { POST_APPROVAL_REPORT_ROUTE_TYPES } from '@/constants/protocols';
import { ProtocolPostApprovalParams } from '@/interface/protocol.interface';
import { PROTOCOL_REVIEW_POST_APPROVAL_ROUTE } from '@/route-names';
import { createRoutePath } from '@utils/route.utils';

export function getProtocolPostApprovalRoute({
  id = '',
  reportType = undefined,
}: Partial<ProtocolPostApprovalParams>): string {
  return createRoutePath(
    {
      id: id as string,
      reportType: reportType as POST_APPROVAL_REPORT_ROUTE_TYPES,
    },
    PROTOCOL_REVIEW_POST_APPROVAL_ROUTE,
  );
}
