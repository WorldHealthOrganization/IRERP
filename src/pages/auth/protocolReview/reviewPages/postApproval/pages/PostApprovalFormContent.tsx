import { POST_APPROVAL_REPORT_ROUTE_TYPES } from '@/constants/protocols';
import { ProtocolPostApprovalParams } from '@/interface/protocol.interface';
import SuspenseWrapper from '@components/SuspenseWrapper';
import { lazy } from 'react';
import { useParams } from 'react-router-dom';

const ProgressReportForm = lazy(
  () => import('./progressReports/ProgressReportForm'),
);
const SAEForm = lazy(() => import('./seriousAdverseEvents/SAEForm'));

export default function PostApprovalFormContent() {
  const { reportType } = useParams<ProtocolPostApprovalParams>();

  switch (reportType) {
    case POST_APPROVAL_REPORT_ROUTE_TYPES.SERIOUS_ADVERSE_EVENTS:
      return (
        <>
          <SuspenseWrapper isLoading={false}>
            <SAEForm />
          </SuspenseWrapper>
        </>
      );

    case POST_APPROVAL_REPORT_ROUTE_TYPES.PROGRESS_REPORTS:
      return (
        <>
          <SuspenseWrapper isLoading={false}>
            <ProgressReportForm />
          </SuspenseWrapper>
        </>
      );

    default:
      return;
  }
}
