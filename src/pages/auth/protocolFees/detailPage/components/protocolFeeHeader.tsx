import { ReactNode } from 'react';
import { PAYMENT_STATUS } from '@/constants/protocols';
import { IPayment, ISponsorAndBudget } from '@/interface/protocol.interface';
import { getPaymentFeeStatusDisplay } from '@/pages/auth/protocolFees/utils/paymentStatusDisplay';
import { AUTH_PROTOCOL_FEES_ROUTE } from '@/route-names';
import { Badge, Box, Button, Group, Stack, Text, Title } from '@mantine/core';
import {
  IconArrowLeft,
  IconCircleCheck,
  IconRotate,
} from '@tabler/icons-react';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { useNavigate } from 'react-router-dom';
import QuickStatsBar from './quickStatsBar';

interface ProtocolFeeHeaderProps {
  payment?: IPayment | null;
  sponsorAndBudget?: ISponsorAndBudget;
  protocolNum?: string;
  onVerifyModalOpen: () => void;
  /** Extra header buttons (e.g. Message) */
  actions?: ReactNode;
}

export default function ProtocolFeeHeader({
  payment,
  sponsorAndBudget,
  protocolNum,
  onVerifyModalOpen,
  actions,
}: ProtocolFeeHeaderProps) {
  const navigate = useNavigate();
  const status = payment?.payment_status;
  const { label, badgeStyles } = getPaymentFeeStatusDisplay(payment);

  return (
    <Stack gap="md">
      <Group justify="space-between" align="flex-start" wrap="wrap" gap="sm">
        <Box>
          <Group gap="xs">
            <Title order={5} c="black">
              Protocol Fee Details
            </Title>
            <Badge size="sm" variant="light" tt="none" {...badgeStyles}>
              {label}
            </Badge>
            {payment?.is_reverted && (
              <Badge
                size="sm"
                variant="light"
                tt="none"
                c="orange.9"
                bg="orange.1"
                leftSection={<IconRotate size={12} />}
              >
                Verification reverted
              </Badge>
            )}
            {payment?.payment_method && (
              <Badge size="sm" variant="light" tt="none" c="blue.9" bg="blue.1">
                {normalizeSnakeCase(payment.payment_method)}
              </Badge>
            )}
          </Group>
          <Text fz="caption_l" c="dimmed">
            <Text span fz="caption_l" fw={500} c="blue.7">
              {protocolNum || '-'}
            </Text>
            {' · '}Payment & sponsorship review
          </Text>
        </Box>

        <Group gap="xs">
          {payment?.id && status === PAYMENT_STATUS.PENDING && (
            <Button
              size="xs"
              radius="md"
              leftSection={<IconCircleCheck size={16} />}
              onClick={onVerifyModalOpen}
            >
              Verify Payment
            </Button>
          )}
          {payment?.id && status === PAYMENT_STATUS.VERIFIED && (
            <Button
              size="xs"
              radius="md"
              variant="outline"
              leftSection={<IconRotate size={16} />}
              onClick={onVerifyModalOpen}
            >
              Revert Payment Verification
            </Button>
          )}
          {actions}
          <Button
            leftSection={<IconArrowLeft size={18} />}
            variant="outline"
            size="xs"
            radius="md"
            onClick={() => navigate(AUTH_PROTOCOL_FEES_ROUTE)}
          >
            Back to Protocol Fees
          </Button>
        </Group>
      </Group>

      <QuickStatsBar payment={payment} sponsorAndBudget={sponsorAndBudget} />
    </Stack>
  );
}
