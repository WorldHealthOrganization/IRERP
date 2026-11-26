import { IResponse, IResponseError } from '@/interface/api.interface';
import {
  IReviewerPayable,
  IReviewerPayout,
} from '@/interface/reviewerPayment.interface';
import {
  payReviewersSchema,
  TPayReviewers,
} from '@/validations/reviewerPayment.validation';
import useFetch from '@hooks/useFetch';
import {
  Button,
  Card,
  Group,
  rem,
  Stack,
  Text,
  Textarea,
  TextInput,
  Title,
} from '@mantine/core';
import { DatePickerInput } from '@mantine/dates';
import { useForm } from '@mantine/form';
import { zodResolver } from '@utils/zodResolver';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import { IconCalendar } from '@tabler/icons-react';
import toastError from '@utils/toastError';
import dayjs from 'dayjs';
import {
  formatNpr,
  PAY_REVIEWERS_MODAL_ID,
  PAY_URL,
  refetchReviewerPayments,
} from '../reviewerPayments.constants';

/** A reviewer with their unpaid reviews for the month (bulk payment) */
export interface IPayableReviewer {
  reviewer_id: ID;
  name?: string | null;
  pending_count: number;
  pending_amount: string | number;
}

interface PayReviewersModalProps {
  ircId: string;
  /** Bulk: all unpaid reviews of these reviewers in the period (none = all time) */
  reviewers?: IPayableReviewer[];
  fromMonth?: string;
  toMonth?: string;
  includeEarlier?: boolean;
  /** Itemised: these reviews only (protocol-wise "Mark paid") */
  payables?: IReviewerPayable[];
  onPaid?: () => void;
}

interface IPayReviewersPayload {
  irc: number;
  reviewers?: ID[];
  payable_ids?: ID[];
  from_month?: string;
  to_month?: string;
  include_earlier?: boolean;
  paid_date: string;
  payment_reference?: string;
  remarks?: string;
}

export default function PayReviewersModal({
  ircId,
  reviewers = [],
  fromMonth,
  toMonth,
  includeEarlier = false,
  payables,
  onPaid,
}: PayReviewersModalProps) {
  const form = useForm<TPayReviewers>({
    initialValues: {
      paid_date: new Date(),
      payment_reference: '',
      remarks: '',
    },
    validate: zodResolver(payReviewersSchema),
  });

  const payMutation = useFetch<
    'post',
    IPayReviewersPayload,
    IResponse<IReviewerPayout[]>
  >(PAY_URL, 'post');

  const reviewerCount = payables
    ? new Set(payables.map((p) => String(p.reviewer))).size
    : reviewers.length;
  const reviewCount = payables
    ? payables.length
    : reviewers.reduce((sum, r) => sum + r.pending_count, 0);
  const total = payables
    ? payables.reduce((sum, p) => sum + Number(p.amount), 0)
    : reviewers.reduce((sum, r) => sum + Number(r.pending_amount), 0);

  const handleSubmit = (values: TPayReviewers) => {
    payMutation.mutate(
      {
        irc: Number(ircId),
        ...(payables
          ? { payable_ids: payables.map((p) => p.id) }
          : {
              reviewers: reviewers.map((r) => r.reviewer_id),
              from_month: fromMonth,
              to_month: toMonth,
              include_earlier: includeEarlier,
            }),
        paid_date: dayjs(values.paid_date).format('YYYY-MM-DD'),
        payment_reference: values.payment_reference,
        remarks: values.remarks,
      },
      {
        onSuccess: () => {
          refetchReviewerPayments();
          notifications.show({
            color: 'green',
            message: `Payment recorded for ${reviewCount} review(s).`,
          });
          onPaid?.();
          modals.close(PAY_REVIEWERS_MODAL_ID);
        },
        onError: (error) => toastError(error?.error as IResponseError),
      },
    );
  };

  return (
    <form
      onSubmit={form.onSubmit(handleSubmit)}
      data-testid="pay-reviewers-form"
    >
      <Stack gap={rem(16)}>
        <Stack gap={rem(4)}>
          <Title fz="body_m" fw={500}>
            Pay reviewers
          </Title>
          <Text fz="caption_l" c="dimmed">
            Record a payment for the unpaid reviews of the selected reviewers.
            Each reviewer is notified.
          </Text>
        </Stack>

        <Card withBorder radius="md" p="sm">
          <Stack gap={rem(6)}>
            <Group justify="space-between">
              <Text fz="caption_l" c="dimmed">
                Reviewers
              </Text>
              <Text fz="caption_l" fw={500}>
                {reviewerCount}
              </Text>
            </Group>
            <Group justify="space-between">
              <Text fz="caption_l" c="dimmed">
                Reviews
              </Text>
              <Text fz="caption_l" fw={500}>
                {reviewCount}
              </Text>
            </Group>
            <Group justify="space-between">
              <Text fz="caption_l" c="dimmed">
                Total
              </Text>
              <Text fz="caption_l" fw={600} data-testid="pay-total">
                {formatNpr(total)}
              </Text>
            </Group>
          </Stack>
        </Card>

        <DatePickerInput
          label="Paid date"
          withAsterisk
          maxDate={new Date()}
          leftSection={<IconCalendar size={16} />}
          {...form.getInputProps('paid_date')}
        />
        <TextInput
          label="Payment reference"
          placeholder="Voucher or transaction number"
          {...form.getInputProps('payment_reference')}
        />
        <Textarea
          label="Remarks"
          placeholder="Optional"
          autosize
          minRows={2}
          {...form.getInputProps('remarks')}
        />

        <Group justify="flex-end" gap={rem(8)}>
          <Button
            variant="default"
            size="sm"
            fw={500}
            onClick={() => modals.close(PAY_REVIEWERS_MODAL_ID)}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            fw={500}
            loading={payMutation.isPending}
          >
            Confirm payment
          </Button>
        </Group>
      </Stack>
    </form>
  );
}

export function openPayReviewersModal(props: PayReviewersModalProps) {
  modals.open({
    modalId: PAY_REVIEWERS_MODAL_ID,
    size: 'md',
    centered: true,
    withCloseButton: false,
    children: <PayReviewersModal {...props} />,
  });
}
