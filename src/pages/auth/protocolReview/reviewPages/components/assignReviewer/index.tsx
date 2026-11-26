import Translation from '@components/Translation';
import { Button, Card, Group, rem, Stack, Text, Tooltip } from '@mantine/core';
import { IconPlus, IconUsers } from '@tabler/icons-react';
import { handleAssignReviewerModal } from './modals/AssignReviewerModal';

export default function AssignReviewer({
  disabledReason,
}: {
  disabledReason?: string;
} = {}) {
  return (
    <Card radius="xl" p={rem(12)} withBorder shadow="none">
      <Stack gap={rem(8)} mb="xs">
        <Group justify="space-between">
          <Text className="inline-flex items-center gap-1" fw={500} fz="body_s">
            <IconUsers size={16} color="gray" />
            <Translation tkey="protocolReview.tabs.review.tabs.reviewSummary.reviewer.assignSubtitle" />
          </Text>
          <Tooltip
            label={disabledReason}
            disabled={!disabledReason}
            multiline
            w={240}
          >
            <Button
              variant="default"
              rightSection={<IconPlus size={16} color="gray" />}
              // Looks disabled but keeps hover, so the tooltip can say why
              data-disabled={!!disabledReason || undefined}
              onClick={() => {
                if (!disabledReason) handleAssignReviewerModal();
              }}
              size="xs"
              fw={500}
              w="fit-content"
              data-testid="assign-reviewer-card-button"
            >
              <Translation tkey="protocolReview.tabs.review.tabs.reviewSummary.reviewer.assignButtonLabel" />
            </Button>
          </Tooltip>
        </Group>
        <Text fw={400} fz="caption_m" c="dimmed">
          <Translation tkey="protocolReview.tabs.review.tabs.reviewSummary.reviewer.assignDesc" />
        </Text>
      </Stack>
    </Card>
  );
}
