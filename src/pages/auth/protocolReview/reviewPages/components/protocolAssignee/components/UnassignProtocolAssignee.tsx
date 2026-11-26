import Translation from '@components/Translation';
import { Button, rem, ThemeIcon } from '@mantine/core';
import { IconX } from '@tabler/icons-react';
import { handleOpenUnassignProtocolAssigneeConfirmationModal } from './UnassignProtocolAssigneeConfirmationModal';

export default function UnassignProtocolAssignee() {
  return (
    <Button
      variant="default"
      size="xs"
      c="red.7"
      rightSection={
        <ThemeIcon size={rem(16)} c="red" variant="transparent">
          <IconX stroke={2} />
        </ThemeIcon>
      }
      className="border border-[var(--mantine-color-red-6)] bg-red-50 hover:bg-red-50"
      onClick={() => handleOpenUnassignProtocolAssigneeConfirmationModal()}
      fw={400}
    >
      <Translation tkey="protocolReview.tabs.review.tabs.reviewSummary.LS.unassignButtonLabel" />
    </Button>
  );
}
