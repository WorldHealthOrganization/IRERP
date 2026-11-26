import { POST_APPROVAL_REPORT_TYPES } from '@/constants/protocols';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import {
  PostApprovalReportQuery,
  usePostApprovalReports,
} from './usePostApprovalReports';

export interface UsePostApprovalUtilsOptions {
  queryOptions?: PostApprovalReportQuery['options'];
}

export interface UsePostApprovalUtilsReturn {
  canSubmitPostApprovalRequest: boolean;
  isLoading: boolean;
}

export function usePostApprovalUtils(
  reportType: POST_APPROVAL_REPORT_TYPES,
  options?: UsePostApprovalUtilsOptions,
): UsePostApprovalUtilsReturn {
  const {
    isSubmitterRole,
    isPureSecretaryRole,
    protocol,
    isLoading: isLoadingProtocol,
  } = useProtocolReviewUtils({});

  const [reportData, { isLoading: isLoadingReports }] = usePostApprovalReports(
    reportType,
    {
      queryOptions: options?.queryOptions,
      filters: `status=requested`,
    },
  );

  const isMonitoringVisit =
    reportType === POST_APPROVAL_REPORT_TYPES.MONITORING_VISIT;
  const isSaeReport = reportType === POST_APPROVAL_REPORT_TYPES.SAE_REPORT;

  const canSubmitPostApprovalRequest = isMonitoringVisit
    ? isPureSecretaryRole && !protocol?.about?.is_marked_for_visit
    : isSubmitterRole && (isSaeReport || (reportData?.length ?? 0) === 0);

  const isLoading = isLoadingReports || isLoadingProtocol;

  return {
    isLoading,
    canSubmitPostApprovalRequest: canSubmitPostApprovalRequest as boolean,
  };
}
