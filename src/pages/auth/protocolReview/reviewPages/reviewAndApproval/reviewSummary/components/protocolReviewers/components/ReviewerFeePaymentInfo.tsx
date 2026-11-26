import {
  IProtocolReviewer,
  ProtocolReviewParams,
} from '@/interface/protocol.interface';
import { Badge, Group, rem, Stack, Text, ThemeIcon } from '@mantine/core';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import {
  IconClock,
  IconCreditCard,
  IconInfoCircle,
  IconRosetteDiscountCheckFilled,
} from '@tabler/icons-react';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import dayjs from 'dayjs';
import { useParams } from 'react-router-dom';

export default function ReviewerFeePaymentInfo({
  reviewer,
}: {
  reviewer: IProtocolReviewer;
}) {
  const { id } = useParams<ProtocolReviewParams>();
  const { isReviewerRole } = useProtocolReviewUtils({ protocolId: id });
  const dateFormat = import.meta.env.VITE_DATE_FORMAT;
  const hasPaidPayment = reviewer?.payment_status === 'paid';

  return (
    <Group wrap="nowrap" gap={rem(8)} align="center">
      <ThemeIcon
        variant="light"
        color={
          hasPaidPayment
            ? (isReviewerRole && 'green.9') || 'green.7'
            : (isReviewerRole && 'blue.9') || 'blue.7'
        }
        bg={
          hasPaidPayment
            ? (isReviewerRole && 'green.1') || 'green.0'
            : (isReviewerRole && 'blue.1') || 'blue.0'
        }
        size={rem(40)}
        radius="xl"
      >
        <IconCreditCard size={20} />
      </ThemeIcon>
      <Stack gap={0}>
        <Text fz="caption_m" tt="uppercase" fw={500} c="dimmed">
          Fee Payment
        </Text>
        <Group gap={rem(6)}>
          <Text
            fz="caption_l"
            fw={500}
            c={hasPaidPayment ? 'green.7' : 'blue.7'}
          >
            NPR {Number(reviewer?.payment_amount || 0).toLocaleString()}
          </Text>

          {!!reviewer?.payment_status && (
            <Badge
              size="sm"
              variant="light"
              c={hasPaidPayment ? 'green.9' : 'blue.9'}
              bg={hasPaidPayment ? 'green.1' : 'blue.1'}
              radius="lg"
              fw={600}
              tt="none"
              leftSection={
                hasPaidPayment ? (
                  <IconRosetteDiscountCheckFilled size={12} />
                ) : (
                  <IconClock size={12} />
                )
              }
            >
              {normalizeSnakeCase(reviewer?.payment_status)}{' '}
              {reviewer?.payment_date
                ? `- ${dayjs(reviewer.payment_date).format(dateFormat)}`
                : ''}
            </Badge>
          )}
        </Group>
        {!hasPaidPayment && isReviewerRole && (
          <Group gap={rem(4)}>
            <ThemeIcon c="gray" variant="transparent" size={rem(18)}>
              <IconInfoCircle />
            </ThemeIcon>
            <Text fs="italic" size="caption_l" c="dimmed">
              Note: The payment will be provided after the completion of the
              review.
            </Text>
          </Group>
        )}
      </Stack>
    </Group>
  );
}
