import { rem, Stack, Text, Title } from '@mantine/core';
import { modals } from '@mantine/modals';
import AssignReviewerModalBody from './components/AssignReviewerModalBody';
import AssignReviewerModalHeader from './components/AssignReviewerModalHeader';

export interface AssignReviewerModalProps {
  reportId?: ID;
}
export default function AssignReviewerModal({
  reportId,
}: AssignReviewerModalProps) {
  return (
    <Stack gap={rem(16)}>
      <AssignReviewerModalHeader
        title={
          <Stack gap={0}>
            <Title order={6}>Assign Reviewer</Title>
            <Text fz="caption_l" c="dimmed">
              Search for and add members to your team.
            </Text>
          </Stack>
        }
        modalId="assignReviewer"
      />
      <AssignReviewerModalBody reportId={reportId} />
    </Stack>
  );
}

export function handleAssignReviewerModal(reportId?: ID) {
  modals.open({
    centered: true,
    size: 1200,
    modalId: 'assignReviewer',
    withCloseButton: false,
    padding: rem(24),
    children: <AssignReviewerModal reportId={reportId} />,
  });
}
