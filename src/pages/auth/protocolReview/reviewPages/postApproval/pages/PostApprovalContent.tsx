import { POST_APPROVAL_REPORT_ROUTE_TYPES } from '@/constants/protocols';
import { ProtocolPostApprovalParams } from '@/interface/protocol.interface';
import SuspenseWrapper from '@components/SuspenseWrapper';
import { lazy } from 'react';
import { useParams } from 'react-router-dom';

const AmendmentRequests = lazy(() => import('./amendmentRequests'));
const FinalReport = lazy(() => import('./finalReport'));
const MonitoringVisits = lazy(() => import('./monitoringVisits'));
const ProgressReports = lazy(() => import('./progressReports'));
const ProtocolDeviations = lazy(() => import('./protocolDeviations'));
const SeriousAdverseEvents = lazy(() => import('./seriousAdverseEvents'));

export default function PostApprovalContent() {
  const { reportType } = useParams<ProtocolPostApprovalParams>();

  switch (reportType) {
    case POST_APPROVAL_REPORT_ROUTE_TYPES.AMENDMENT_REQUESTS:
      return (
        <>
          <SuspenseWrapper isLoading={false}>
            <AmendmentRequests />
          </SuspenseWrapper>
        </>
      );

    case POST_APPROVAL_REPORT_ROUTE_TYPES.MONITORING_VISITS:
      return (
        <>
          <SuspenseWrapper isLoading={false}>
            <MonitoringVisits />
          </SuspenseWrapper>
        </>
      );

    case POST_APPROVAL_REPORT_ROUTE_TYPES.PROTOCOL_DEVIATIONS:
      return (
        <>
          <SuspenseWrapper isLoading={false}>
            <ProtocolDeviations />
          </SuspenseWrapper>
        </>
      );

    case POST_APPROVAL_REPORT_ROUTE_TYPES.SERIOUS_ADVERSE_EVENTS:
      return (
        <>
          <SuspenseWrapper isLoading={false}>
            <SeriousAdverseEvents />
          </SuspenseWrapper>
        </>
      );

    case POST_APPROVAL_REPORT_ROUTE_TYPES.PROGRESS_REPORTS:
      return (
        <>
          <SuspenseWrapper isLoading={false}>
            <ProgressReports />
          </SuspenseWrapper>
        </>
      );

    case POST_APPROVAL_REPORT_ROUTE_TYPES.FINAL_REPORT:
      return (
        <>
          <SuspenseWrapper isLoading={false}>
            <FinalReport />
          </SuspenseWrapper>
        </>
      );

    default:
      break;
  }
}
