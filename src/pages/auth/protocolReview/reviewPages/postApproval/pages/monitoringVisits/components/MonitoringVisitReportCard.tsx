import ReportCardFrame from '../../../layout/ReportCardFrame';
import { PostApprovalReport } from '../../../protocolPostApproval.interface';
import MonitoringVisitReportDetails from './MonitoringVisitReportDetails';
export default function MonitoringVisitReportCard({
  finalReport,
}: {
  finalReport: PostApprovalReport;
}) {
  return (
    <ReportCardFrame
      report={finalReport}
      defaultOpen={finalReport.status === 'requested'}
      body={<MonitoringVisitReportDetails finalReport={finalReport} />}
      reviewers={[]}
      showCommunication={false}
      showAssignReviewerButton={false}
    />
  );
}
