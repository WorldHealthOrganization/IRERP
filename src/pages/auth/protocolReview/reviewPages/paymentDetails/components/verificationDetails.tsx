import { ProtocolReviewParams } from '@/interface/protocol.interface';
import useProtocolReview from '@/queries/protocolQuery';
import {
  Avatar,
  Badge,
  Card,
  Divider,
  Group,
  rem,
  Stack,
  Text,
} from '@mantine/core';
import { IconCircleCheck } from '@tabler/icons-react';
import normalizeCamelCase from '@utils/normalizeCamelCase';
import { useParams } from 'react-router-dom';
import { getPaymentBadgeStyles } from '../utils/getPaymentBagdeColor';
import { PaymentItem } from './paymentVerificationModal';

export default function VerificationDetails({ payment_status }: PaymentItem) {
  const { id } = useParams<ProtocolReviewParams>();
  const [protocol] = useProtocolReview({
    protocolId: id as string,
  });

  const payment = protocol?.payment;

  return (
    <Card
      radius="lg"
      withBorder
      p={rem(16)}
      bg="gray.0"
      style={{ borderColor: 'var(--mantine-color-green-2)' }}
    >
      <Stack gap={rem(14)}>
        <Group gap={rem(10)} align="center">
          <Avatar size={rem(36)} radius="md" bg="green.1">
            <IconCircleCheck
              size={18}
              color="var(--mantine-color-green-7)"
              stroke={1.8}
            />
          </Avatar>
          <Text fz="body_s" fw={600} c="gray.11">
            Verification Details
          </Text>
        </Group>

        <Divider />

        <Group justify="space-between" align="center">
          <Group gap={rem(10)} align="center">
            <Avatar
              src={payment?.updated_by?.image}
              alt={payment?.updated_by?.fullname}
              size="sm"
              color="blue"
              name={payment?.updated_by?.fullname}
            />
            <Text fz="caption_l" fw={500} c="gray.10">
              {payment?.updated_by?.fullname}
            </Text>
            <Badge
              variant="filled"
              c="purple.9"
              bg="purple.1"
              fz="caption_m"
              radius="xl"
              tt="capitalize"
              ta="center"
              px={rem(12)}
              size={rem(24)}
              fw={500}
            >
              Account User
            </Badge>
          </Group>

          <Group gap={rem(8)} align="center">
            <Text fz="caption_l" c="dimmed">
              Status:
            </Text>
            <Badge tt="none" {...getPaymentBadgeStyles(payment_status)}>
              {normalizeCamelCase(payment_status)}
            </Badge>
          </Group>
        </Group>
      </Stack>
    </Card>
  );
}
