import {
  PROTOCOL_FORM_SUBMISSION_TYPE,
  PROTOCOL_REVIEW_ROUTE_STEPS,
} from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { PROTOCOL_REVIEW_ROUTE } from '@/route-names';
import { createRoutePath } from '@utils/route.utils';

export function getProtocolReviewRoute({
  id = '',
  type = undefined,
  step = undefined,
  reportType = '',
  query,
}: Partial<ProtocolReviewParams> & { query?: string }): string {
  return (
    createRoutePath(
      {
        id: id as string,
        type: type as PROTOCOL_FORM_SUBMISSION_TYPE,
        step: step as PROTOCOL_REVIEW_ROUTE_STEPS,
        'report-type': reportType,
      },
      PROTOCOL_REVIEW_ROUTE,
    ) + (query ? `?${query}` : '')
  );
}
