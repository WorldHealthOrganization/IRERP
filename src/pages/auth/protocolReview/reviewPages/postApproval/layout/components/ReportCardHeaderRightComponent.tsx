import { ActionIcon, Group } from '@mantine/core';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { IconChevronDown, IconChevronUp, ReactNode } from '@tabler/icons-react';
import AssignReviewerButton from '../../components/AssignReviewerButton';
import NotificationLetter from '../../components/NotificationLetter';
import {
  PostApprovalReport,
  PostApprovalReviewer,
} from '../../protocolPostApproval.interface';

export default function ReportCardHeaderRightComponent({
  report,
  open,
  toggle,
  metaActions,
  showAssignReviewerButton,
  showNotificationLetterButton = true,
  reviewers,
}: {
  report: PostApprovalReport;
  metaActions?: ReactNode;
  open: boolean;
  toggle: () => void;
  showAssignReviewerButton?: boolean;
  showNotificationLetterButton?: boolean;
  reviewers?: PostApprovalReviewer[];
}) {
  const { isPureSecretaryRole, isSubmitterRole } = useProtocolReviewUtils({});

  return (
    <>
      <Group wrap="nowrap">
        {metaActions}
        {isPureSecretaryRole && (
          <>
            {showAssignReviewerButton && <AssignReviewerButton data={report} />}
            {showNotificationLetterButton && (
              <NotificationLetter reportData={report} reviewers={reviewers} />
            )}
          </>
        )}
        {/* The research team can download the letter once the report is completed */}
        {isSubmitterRole &&
          showNotificationLetterButton &&
          report?.status === 'completed' && (
            <NotificationLetter reportData={report} />
          )}
        <ActionIcon variant="subtle" onClick={toggle}>
          {open ? <IconChevronUp /> : <IconChevronDown />}
        </ActionIcon>
      </Group>
    </>
  );
}
