import { IProtocolReviewer } from '@/interface/protocol.interface';
import { Divider, Group, rem, Stack, Text, ThemeIcon } from '@mantine/core';
import { IconListCheck } from '@tabler/icons-react';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import dayjs from 'dayjs';
import { getReviewStatusStyles } from '../../../../utils/reviewerProfileUtils';
import ReviewerFeePaymentInfo from './ReviewerFeePaymentInfo';

export default function ReviewerPaymentSummary({
  reviewer,
}: {
  reviewer: IProtocolReviewer;
}) {
  const dateFormat = import.meta.env.VITE_DATE_FORMAT;

  return (
    <>
      <Divider mt="xs" mb="xs" />
      <Group wrap="nowrap" align="center" justify="space-between">
        {/* STATUS COLUMN */}
        <Group wrap="nowrap" gap="sm">
          <ThemeIcon
            variant="light"
            size={rem(40)}
            radius="xl"
            {...getReviewStatusStyles(reviewer?.status, 'badge')}
          >
            <IconListCheck size={20} />
          </ThemeIcon>
          <Stack gap={0}>
            <Text fz="caption_m" tt="uppercase" fw={500} c="dimmed">
              Review Status
            </Text>
            <Text
              fz="caption_l"
              fw={500}
              {...getReviewStatusStyles(reviewer?.status)}
            >
              {reviewer?.status
                ? `Review ${normalizeSnakeCase(reviewer.status)}`
                : 'Pending'}
            </Text>
            {!!reviewer?.review_submitted_date && (
              <Text fz="caption_m" c="dimmed">
                {dayjs(reviewer.review_submitted_date).format(dateFormat)}
              </Text>
            )}
          </Stack>
        </Group>

        {/* PAYMENT COLUMN: account users pay reviewers from Reviewer Payments */}
        <ReviewerFeePaymentInfo reviewer={reviewer} />
      </Group>
      <Divider mt="xs" mb="xs" />
    </>
  );
}
