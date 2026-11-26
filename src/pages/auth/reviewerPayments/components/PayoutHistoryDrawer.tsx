import { IListReponse } from '@/interface/api.interface';
import { IReviewerPayout } from '@/interface/reviewerPayment.interface';
import Table from '@components/Table';
import NoData from '@components/Table/NoData';
import useFetch from '@hooks/useFetch';
import { Drawer, Text } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useRequestReceipt } from '@pages/auth/conversations/hooks/useConversations';
import { toastApiError } from '@utils/api.utils';
import {
  formatPeriod,
  PAYOUTS_URL,
  refetchReviewerPayments,
} from '../reviewerPayments.constants';
import payoutColumns from './payoutColumns';
import { openRevertPayoutModal } from './RevertPayoutModal';

interface PayoutHistoryDrawerProps {
  opened: boolean;
  onClose: () => void;
  ircId?: string;
  /** Period (YYYY-MM months); none = all time */
  fromMonth?: string;
  toMonth?: string;
  canPay: boolean;
}

/** Payments made to the IRC's reviewers in the period, with revert. */
export default function PayoutHistoryDrawer({
  opened,
  onClose,
  ircId,
  fromMonth,
  toMonth,
  canPay,
}: PayoutHistoryDrawerProps) {
  const params = new URLSearchParams({ irc: ircId ?? '', limit: '100' });
  if (fromMonth) params.set('from_month', fromMonth);
  if (toMonth) params.set('to_month', toMonth);
  const payouts = useFetch<'get', IListReponse<IReviewerPayout>>(
    PAYOUTS_URL,
    'get',
    { enabled: opened && !!ircId },
    params.toString(),
  );
  const requestReceipt = useRequestReceipt();
  const handleRequestReceipt = (payout: IReviewerPayout) =>
    requestReceipt.mutate(
      { payout: payout.id },
      {
        onSuccess: () => {
          refetchReviewerPayments();
          notifications.show({
            color: 'green',
            message: `${payout.reviewer_name} has been asked to confirm the payment.`,
          });
        },
        onError: toastApiError,
      },
    );

  return (
    <Drawer
      opened={opened}
      onClose={onClose}
      position="right"
      size="xl"
      title={
        <Text fw={500}>
          Payout history – {formatPeriod(fromMonth, toMonth)}
        </Text>
      }
    >
      <div data-testid="payout-history">
        <Table<IReviewerPayout>
          data={payouts.data?.data?.results ?? []}
          columns={payoutColumns({
            canPay,
            onRevert: openRevertPayoutModal,
            onRequestReceipt: handleRequestReceipt,
          })}
          loading={payouts.isLoading}
          noData={<NoData notFoundMessage="No payments made in this period." />}
        />
      </div>
    </Drawer>
  );
}
