import { POST_APPROVAL_REPORT_TYPES } from '@/constants/protocols';
import { Box, Card, Collapse, Divider, Stack, Text } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { ReactNode } from 'react';
import AssignedReviewer from '../components/AssignedReviewer';
import Communication from '../components/Communication';
import {
  PostApprovalCommunication,
  PostApprovalReport,
  PostApprovalReviewer,
} from '../protocolPostApproval.interface';
import ReportCardHeader from './ReportCardHeader';

interface ReportCardFrameProps {
  body: ReactNode;
  report: PostApprovalReport;
  reviewers: PostApprovalReviewer[];
  communication?: PostApprovalCommunication[];
  defaultOpen: boolean;
  metaActions?: ReactNode;
  actions?: ReactNode;
  showCommunication?: boolean;
  showAssignReviewerButton?: boolean;
}

export default function ReportCardFrame({
  report,
  defaultOpen,
  metaActions,
  body,
  reviewers,
  communication,
  actions,
  showCommunication = true,
  showAssignReviewerButton = true,
}: ReportCardFrameProps) {
  const [open, { toggle }] = useDisclosure(defaultOpen);
  const { isPureSecretaryRole, isSubmitterRole } = useProtocolReviewUtils({});
  const { isAssignedToLS } = useProtocolReviewUtils({
    protocolId: report?.protocol as string,
  });
  return (
    <Card withBorder radius="xl" bd="gray.2" p="lg">
      {/* Card Header */}
      <ReportCardHeader
        metaActions={metaActions}
        reportData={report}
        open={open}
        toggle={toggle}
        showAssignReviewerButton={showAssignReviewerButton}
        reviewers={reviewers}
        showNotificationLetterButton={
          report?.report_type === POST_APPROVAL_REPORT_TYPES.AMENDMENT_REPORT
            ? false
            : true
        }
      />

      <Collapse in={open}>
        <Divider mt="sm" mb="lg" />
        <Box>
          {/* Body */}
          {body}

          {/* Reviewer Details */}
          {reviewers.length > 0 && (
            <>
              <Divider mt="sm" mb="lg" />
              <Stack>
                <Text fz="body_s" fw={500}>
                  Reviewer Details
                </Text>
                {reviewers.map((reviewer: PostApprovalReviewer) => (
                  <AssignedReviewer
                    key={reviewer.id}
                    reviewer={reviewer}
                    reportData={report}
                  />
                ))}
              </Stack>
            </>
          )}
          {(isPureSecretaryRole || isSubmitterRole) &&
            showCommunication &&
            isAssignedToLS && (
              <>
                <Divider mt="sm" mb="lg" />
                <Communication report={report} comments={communication} />
              </>
            )}
          {actions && (
            <>
              <Divider mt="sm" mb="lg" />
              {actions}
            </>
          )}
        </Box>
      </Collapse>
    </Card>
  );
}
