import HoverButton from '@components/HoverButton';
import downloadAuthFile from '@libs/downloadAuthFile';
import { Box, Button, rem, Stack, ThemeIcon } from '@mantine/core';
import { IconFileDescriptionFilled } from '@tabler/icons-react';
import {
  PostApprovalReport,
  PostApprovalReviewer,
} from '../../protocolPostApproval.interface';
import { handleOpenNotificationLetterModal } from './components/NotificationLetterModal';

export default function NotificationLetter({
  reportData,
  reviewers,
}: {
  reportData: PostApprovalReport;
  reviewers?: PostApprovalReviewer[];
}) {
  const reviewer = reviewers?.filter(
    (reviewer) => reviewer?.status === 'reviewing',
  );
  const disabled = Array.isArray(reviewer) && reviewer?.length > 0;

  if (reportData?.status === 'requested') {
    return (
      <Box>
        <HoverButton
          label="Complete this request"
          disabled={disabled}
          hoverText="Reviewers have not completed the review. Please wait for the reviewers to complete the request."
          buttonProps={{
            onClick: () => handleOpenNotificationLetterModal(reportData),
            size: 'sm',
          }}
          hoverCardProps={{
            width: rem(230),
            radius: 'xl',
          }}
        />
      </Box>
    );
  }

  if (reportData?.status === 'completed') {
    return (
      <Stack gap="xs">
        {reportData?.decision_letter_path && (
          <Button
            variant="outline"
            size="sm"
            className="w-max border-gray-300"
            fw={400}
            leftSection={
              <ThemeIcon size="sm" variant="transparent" color="blue">
                <IconFileDescriptionFilled />
              </ThemeIcon>
            }
            onClick={() => downloadAuthFile(reportData?.decision_letter_path)}
          >
            Notification Letter
          </Button>
        )}
      </Stack>
    );
  }
}
