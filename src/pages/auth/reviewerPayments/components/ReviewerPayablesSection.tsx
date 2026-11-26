import { IListReponse } from '@/interface/api.interface';
import { IReviewerPayable } from '@/interface/reviewerPayment.interface';
import useFetch from '@hooks/useFetch';
import {
  Badge,
  Button,
  Checkbox,
  Divider,
  Group,
  Loader,
  SegmentedControl,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { IconCash } from '@tabler/icons-react';
import ExportExcelButton from '@pages/auth/reviewers/components/ExportExcelButton';
import { useEffect, useState } from 'react';
import {
  PAYABLES_URL,
  REVIEWER_STATEMENT_EXCEL_URL,
} from '../reviewerPayments.constants';
import PayableItem from './PayableItem';
import { openPayReviewersModal } from './PayReviewersModal';

interface ReviewerPayablesSectionProps {
  ircId: string;
  reviewerId: ID;
  /** Account user of the IRC: Mark paid per protocol and Pay selected */
  canPay: boolean;
}

const statusOptions = [
  { value: 'pending', label: 'Unpaid' },
  { value: 'paid', label: 'Paid' },
  { value: 'all', label: 'All' },
];

/**
 * A reviewer's payable reviews in an IRC (reviewer detail page): the one
 * place to see and pay a reviewer protocol by protocol.
 */
export default function ReviewerPayablesSection({
  ircId,
  reviewerId,
  canPay,
}: ReviewerPayablesSectionProps) {
  const [status, setStatus] = useState('pending');
  const [selected, setSelected] = useState<Record<string, IReviewerPayable>>(
    {},
  );

  const params = new URLSearchParams({
    irc: ircId,
    reviewer: String(reviewerId),
    limit: '100',
  });
  if (status !== 'all') params.set('status', status);

  const payables = useFetch<'get', IListReponse<IReviewerPayable>>(
    PAYABLES_URL,
    'get',
    { enabled: !!ircId && !!reviewerId },
    params.toString(),
  );
  const rows = payables.data?.data?.results ?? [];
  const selectedRows = Object.values(selected);

  useEffect(() => setSelected({}), [status, ircId, reviewerId]);

  const toggle = (payable: IReviewerPayable) =>
    setSelected((prev) => {
      const next = { ...prev };
      const key = String(payable.id);
      if (next[key]) delete next[key];
      else next[key] = payable;
      return next;
    });

  const pay = (items: IReviewerPayable[]) =>
    openPayReviewersModal({
      ircId,
      payables: items,
      onPaid: () => setSelected({}),
    });

  return (
    <Stack gap="sm" data-testid="reviewer-payables-section">
      <Group justify="space-between">
        <Title order={6} c="black">
          Payments
        </Title>
        <Group gap="xs">
          <SegmentedControl
            size="xs"
            value={status}
            onChange={setStatus}
            data={statusOptions}
          />
          {/* Paid and unpaid protocols of this reviewer, with totals */}
          <ExportExcelButton
            options={[
              {
                label: 'Export',
                url: `/${REVIEWER_STATEMENT_EXCEL_URL}`,
                params: { irc: ircId, reviewer: reviewerId },
                fileName: `review-payments-${reviewerId}`,
              },
            ]}
          />
          {canPay && (
            <Button
              size="xs"
              radius="md"
              leftSection={<IconCash size={16} />}
              disabled={!selectedRows.length}
              data-testid="pay-selected-payables"
              onClick={() => pay(selectedRows)}
            >
              Pay selected
              {selectedRows.length ? (
                <Badge ml={6} size="xs" variant="white">
                  {selectedRows.length}
                </Badge>
              ) : null}
            </Button>
          )}
        </Group>
      </Group>
      <Divider />
      {payables.isLoading ? (
        <Loader size="sm" />
      ) : rows.length === 0 ? (
        // Not a search: just say there is nothing yet (no image)
        <Text fz="caption_l" c="dimmed" data-testid="payables-empty">
          No payments to show.
        </Text>
      ) : (
        rows.map((payable) => {
          const unpaid = payable.status === 'pending';
          return (
            <Group key={payable.id} wrap="nowrap" align="center" gap="sm">
              {canPay && (
                <Checkbox
                  size="xs"
                  aria-label={`Select ${payable.protocol_num}`}
                  data-testid={`select-payable-${payable.id}`}
                  disabled={!unpaid}
                  checked={!!selected[String(payable.id)]}
                  onChange={() => toggle(payable)}
                />
              )}
              <Stack gap={4} flex={1}>
                <PayableItem payable={payable} />
              </Stack>
              {canPay && unpaid && (
                <Button
                  size="xs"
                  variant="light"
                  data-testid={`mark-paid-${payable.id}`}
                  onClick={() => pay([payable])}
                >
                  Mark paid
                </Button>
              )}
            </Group>
          );
        })
      )}
    </Stack>
  );
}
