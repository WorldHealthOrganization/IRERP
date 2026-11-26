import { Flex } from '@mantine/core';
import { ReactNode } from '@tabler/icons-react';
import {
  PostApprovalReport,
  PostApprovalReviewer,
} from '../protocolPostApproval.interface';
import ReportCardHeaderLeftComponent from './components/ReportCardHeaderLeftComponent';
import ReportCardHeaderRightComponent from './components/ReportCardHeaderRightComponent';

interface ReportCardHeaderProps {
  reportData: PostApprovalReport;
  metaActions?: ReactNode;
  open: boolean;
  toggle: () => void;
  showAssignReviewerButton?: boolean;
  showNotificationLetterButton?: boolean;
  reviewers?: PostApprovalReviewer[];
}

export default function ReportCardHeader({
  reportData,
  metaActions,
  open,
  toggle,
  showAssignReviewerButton = true,
  showNotificationLetterButton = true,
  reviewers,
}: ReportCardHeaderProps) {
  return (
    <Flex
      direction="row"
      wrap="nowrap"
      justify="space-between"
      align="flex-start"
      gap="md"
    >
      <ReportCardHeaderLeftComponent reportData={reportData} />

      <ReportCardHeaderRightComponent
        metaActions={metaActions}
        open={open}
        toggle={toggle}
        report={reportData}
        showAssignReviewerButton={showAssignReviewerButton}
        showNotificationLetterButton={showNotificationLetterButton}
        reviewers={reviewers}
      />
    </Flex>
  );
}
