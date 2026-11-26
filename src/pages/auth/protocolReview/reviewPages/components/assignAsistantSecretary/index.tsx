import Translation from '@components/Translation';
import {
  Button,
  Card,
  Group,
  rem,
  Stack,
  Text,
  ThemeIcon,
} from '@mantine/core';
import { IconAlertCircle } from '@tabler/icons-react';
import { handleOpenAssignSecretaryModal } from './components/AssignSecretaryModal';

export default function AssignAsistantSecretary() {
  return (
    <>
      <Card radius="xl" p={rem(12)} withBorder shadow="sm">
        <Stack gap={rem(0)} mb="xs">
          <Group justify="space-between">
            <Text fz="body_s" fw={500}>
              <Translation tkey="protocolReview.tabs.review.tabs.reviewSummary.assignLabel" />
            </Text>

            <Button
              variant="filled"
              w="fit-content"
              size="sm"
              onClick={() => handleOpenAssignSecretaryModal()}
            >
              <Translation tkey="protocolReview.tabs.review.tabs.reviewSummary.assignButtonLabel" />
            </Button>
          </Group>
          <Group gap={rem(4)} align="center">
            <ThemeIcon variant="transparent" color="gray" size={rem(16)}>
              <IconAlertCircle />
            </ThemeIcon>
            <Text fz="caption_l" fw={400} c="dimmed">
              <Translation tkey="protocolReview.tabs.review.tabs.reviewSummary.assignDesc" />
            </Text>
          </Group>
        </Stack>
      </Card>
    </>
  );
}
