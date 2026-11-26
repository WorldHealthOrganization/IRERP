import { PAYMENT_STATUS } from '@/constants/protocols';
import { IProtocolFeeItem } from '@/interface/protocol.interface';
import { ModalWrapper } from '@components/Modals/components/ModalWrapper';
import { ViewLabel } from '@components/ViewComponents/components/ViewBase';
import useFetch from '@hooks/useFetch';
import queryClient from '@libs/queryClient';
import {
  Badge,
  Button,
  Card,
  Group,
  SimpleGrid,
  Stack,
  Text,
  Textarea,
  rem,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import { IconArrowRight } from '@tabler/icons-react';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import toastError from '@utils/toastError';
import { useState } from 'react';
import { formatMoney } from './detailPage/components/detail.utils';

export const ACCOUNT_PAYMENT_VERIFICATION_MODAL_ID =
  'account-payment-verification-modal';

// The system's modal context (see components/Modals)
const modalContext = { closeModal: (id: string) => modals.close(id) };

export default function AccountUserPaymentVerificationModal({
  payment,
  protocol_num,
}: {
  payment?: IProtocolFeeItem['payment'];
  protocol_num?: string;
}) {
  const isVerified = payment?.payment_status === PAYMENT_STATUS.VERIFIED;
  const [remark, setRemark] = useState('');
  const protocol = protocol_num || 'this protocol';

  const updatePaymentStatus = useFetch<
    'post',
    { status: PAYMENT_STATUS; remarks?: string }
  >(`/protocols/payment/${payment?.id}/status`, 'post', {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const key = query.queryKey?.[0];
          return typeof key === 'string' && key.includes('account-protocol');
        },
      });
      modals.close(ACCOUNT_PAYMENT_VERIFICATION_MODAL_ID);
      notifications.show({
        color: isVerified ? 'orange' : 'green',
        message: isVerified
          ? 'Payment status reverted to Pending.'
          : 'Payment verified successfully!',
      });
    },
    onError: (error) => {
      if (!error?.error) return;
      toastError(error.error);
    },
  });

  const handleConfirm = () => {
    if (isVerified) {
      updatePaymentStatus.mutate({
        status: PAYMENT_STATUS.PENDING,
        remarks: remark.trim() || undefined,
      });
      return;
    }
    updatePaymentStatus.mutate({ status: PAYMENT_STATUS.VERIFIED });
  };

  const summary = [
    { label: 'Protocol ID', value: protocol_num },
    {
      label: 'Payment method',
      value: payment?.payment_method
        ? normalizeSnakeCase(payment.payment_method)
        : null,
    },
    {
      label: 'Deposited amount',
      value: formatMoney(payment?.transaction_amount, payment?.currency),
    },
    { label: 'Deposited by', value: payment?.deposited_by },
  ];

  return (
    <ModalWrapper
      id={ACCOUNT_PAYMENT_VERIFICATION_MODAL_ID}
      context={modalContext}
      title={isVerified ? 'Revert Payment Verification' : 'Verify Payment'}
      desc={
        isVerified
          ? `Use this only to correct a mistaken verification. The payment for protocol ${protocol} goes back to Pending and has to be verified again.`
          : `Mark the payment for protocol ${protocol} as Verified.`
      }
    >
      <Stack gap="md" data-testid="payment-verification-modal">
        {isVerified && (
          <Group gap="xs" data-testid="payment-status-change">
            <Badge size="sm" variant="light" tt="none" c="green.9" bg="green.1">
              Verified
            </Badge>
            <IconArrowRight size={14} color="var(--mantine-color-gray-6)" />
            <Badge
              size="sm"
              variant="light"
              tt="none"
              c="orange.9"
              bg="orange.1"
            >
              Pending
            </Badge>
          </Group>
        )}

        {/* Payment summary, as the system's detail cards */}
        <Card radius="xl" bg="#F9F9F9" p={14}>
          <SimpleGrid cols={2} spacing="md" verticalSpacing="sm">
            {summary.map((row) => (
              <Stack key={row.label} gap={2}>
                <ViewLabel>{row.label}</ViewLabel>
                <Text fz="caption_l" c="dimmed">
                  {row.value || '-'}
                </Text>
              </Stack>
            ))}
          </SimpleGrid>
        </Card>

        {isVerified && (
          <Textarea
            label="Reason for correction (optional)"
            placeholder="Why is this verification being reverted?"
            value={remark}
            onChange={(event) => setRemark(event.currentTarget.value)}
            minRows={3}
            autosize
            styles={{ label: { fontSize: rem(14), fontWeight: 500 } }}
          />
        )}

        <Stack gap={rem(8)}>
          <Button
            fz="caption_l"
            bg={isVerified ? 'orange.1' : 'green.1'}
            c={isVerified ? 'orange.9' : 'green.9'}
            loading={updatePaymentStatus.isPending}
            onClick={handleConfirm}
          >
            {isVerified ? 'Revert to Pending' : 'Confirm Verification'}
          </Button>
          <Button
            variant="outline"
            fz="caption_l"
            onClick={() => modals.close(ACCOUNT_PAYMENT_VERIFICATION_MODAL_ID)}
          >
            Cancel
          </Button>
        </Stack>
      </Stack>
    </ModalWrapper>
  );
}
