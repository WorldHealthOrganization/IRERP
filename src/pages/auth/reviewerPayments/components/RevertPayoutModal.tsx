import { IResponse, IResponseError } from '@/interface/api.interface';
import { IReviewerPayout } from '@/interface/reviewerPayment.interface';
import {
  revertPayoutSchema,
  TRevertPayout,
} from '@/validations/reviewerPayment.validation';
import useFetch from '@hooks/useFetch';
import {
  Button,
  Group,
  Paper,
  rem,
  Stack,
  Text,
  Textarea,
  Title,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { zodResolver } from '@utils/zodResolver';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import toastError from '@utils/toastError';
import dayjs from 'dayjs';
import {
  formatNpr,
  refetchReviewerPayments,
  REVERT_PAYOUT_MODAL_ID,
  revertPayoutUrl,
} from '../reviewerPayments.constants';

export default function RevertPayoutModal({
  payout,
}: {
  payout: IReviewerPayout;
}) {
  const form = useForm<TRevertPayout>({
    initialValues: { reason: '' },
    validate: zodResolver(revertPayoutSchema),
  });

  const revertMutation = useFetch<
    'post',
    TRevertPayout,
    IResponse<IReviewerPayout>
  >(revertPayoutUrl(payout.id), 'post');

  const handleSubmit = (values: TRevertPayout) => {
    revertMutation.mutate(values, {
      onSuccess: () => {
        refetchReviewerPayments();
        notifications.show({ color: 'green', message: 'Payment reverted.' });
        modals.close(REVERT_PAYOUT_MODAL_ID);
      },
      onError: (error) => toastError(error?.error as IResponseError),
    });
  };

  return (
    <form
      onSubmit={form.onSubmit(handleSubmit)}
      data-testid="revert-payout-form"
    >
      <Stack gap={rem(16)}>
        <Title fz="body_m" fw={500}>
          Revert payment
        </Title>
        <Paper bg="red.0" p="sm" radius="md">
          <Text fz="caption_l">
            {formatNpr(payout.total_amount)} paid to {payout.reviewer_name} for{' '}
            {dayjs(payout.period).format('MMMM YYYY')} will be marked unpaid
            again. The reviewer is notified with your reason.
          </Text>
        </Paper>
        <Textarea
          label="Reason"
          withAsterisk
          autosize
          minRows={3}
          {...form.getInputProps('reason')}
        />
        <Group justify="flex-end" gap={rem(8)}>
          <Button
            variant="default"
            size="sm"
            fw={500}
            onClick={() => modals.close(REVERT_PAYOUT_MODAL_ID)}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            color="red"
            size="sm"
            fw={500}
            loading={revertMutation.isPending}
          >
            Revert payment
          </Button>
        </Group>
      </Stack>
    </form>
  );
}

export function openRevertPayoutModal(payout: IReviewerPayout) {
  modals.open({
    modalId: REVERT_PAYOUT_MODAL_ID,
    size: 'md',
    centered: true,
    withCloseButton: false,
    children: <RevertPayoutModal payout={payout} />,
  });
}
