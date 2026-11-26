import { refetchReviewerPayments } from '@pages/auth/reviewerPayments/reviewerPayments.constants';
import {
  Button,
  Group,
  rem,
  Stack,
  Text,
  Textarea,
  Title,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import { toastApiError } from '@utils/api.utils';
import { useRespondReceipt } from '../hooks/useConversations';

export const RESPOND_RECEIPT_MODAL_ID = 'respondReceiptModal';

/** Reviewer confirms (or reports a problem with) a payment the account team made. */
export default function RespondReceiptModal({
  payoutId,
  confirmed,
}: {
  payoutId: ID;
  confirmed: boolean;
}) {
  const form = useForm({
    initialValues: { note: '' },
    validate: {
      note: (value: string) =>
        !confirmed && !value.trim()
          ? 'Tell the account team what is wrong'
          : null,
    },
  });
  const respond = useRespondReceipt();

  const handleSubmit = (values: { note: string }) => {
    respond.mutate(
      { payout: payoutId, confirmed, note: values.note },
      {
        onSuccess: () => {
          refetchReviewerPayments();
          notifications.show({
            color: 'green',
            message: confirmed
              ? 'Thanks, the account team has been told you received the payment.'
              : 'The account team has been told about the problem.',
          });
          modals.close(RESPOND_RECEIPT_MODAL_ID);
        },
        onError: toastApiError,
      },
    );
  };

  return (
    <form
      onSubmit={form.onSubmit(handleSubmit)}
      data-testid="respond-receipt-form"
    >
      <Stack gap={rem(16)}>
        <Title fz="body_m" fw={500}>
          {confirmed ? 'Confirm payment received' : 'Report a problem'}
        </Title>
        <Text fz="caption_l" c="dimmed">
          {confirmed
            ? 'Confirm that this payment has reached your bank account.'
            : 'Describe the problem, for example the amount is wrong or nothing has arrived yet.'}
        </Text>
        <Textarea
          label={confirmed ? 'Note (optional)' : 'What is wrong?'}
          withAsterisk={!confirmed}
          autosize
          minRows={3}
          {...form.getInputProps('note')}
        />
        <Group justify="flex-end" gap={rem(8)}>
          <Button
            variant="default"
            size="xs"
            radius="md"
            onClick={() => modals.close(RESPOND_RECEIPT_MODAL_ID)}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="xs"
            radius="md"
            color={confirmed ? undefined : 'red'}
            loading={respond.isPending}
          >
            {confirmed ? 'Confirm received' : 'Send'}
          </Button>
        </Group>
      </Stack>
    </form>
  );
}

export function openRespondReceiptModal(payoutId: ID, confirmed: boolean) {
  modals.open({
    modalId: RESPOND_RECEIPT_MODAL_ID,
    size: 'md',
    centered: true,
    withCloseButton: false,
    children: <RespondReceiptModal payoutId={payoutId} confirmed={confirmed} />,
  });
}
