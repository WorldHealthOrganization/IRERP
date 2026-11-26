import Translation from '@components/Translation';
import {
  Badge,
  Card,
  Divider,
  Flex,
  Group,
  rem,
  Stack,
  Text,
  ThemeIcon,
} from '@mantine/core';
import useProtocolActiveReview from '@pages/auth/protocolReview/hooks/useProtocolActiveReview';
import { IconCalendar, IconCircleCheck } from '@tabler/icons-react';
import dayjs from 'dayjs';
import ReviewerFeePaymentInfo from '../../components/protocolReviewers/components/ReviewerFeePaymentInfo';

export default function ReviewerAssignedStatus() {
  const dateFormat = import.meta.env.VITE_DATE_FORMAT;
  const [activeReview] = useProtocolActiveReview();

  return (
    <>
      <Stack gap={rem(8)}>
        <Card radius="xl" bg="blue.0" shadow="none" p="md">
          <Flex direction="row" gap={rem(8)} justify="flex-start">
            <ThemeIcon variant="transparent" color="blue.7" size={rem(28)}>
              <IconCircleCheck size={rem(28)} stroke={1.5} />
            </ThemeIcon>
            <Stack gap={rem(4)} w="100%">
              <Text fw={500}>
                <Translation tkey="protocolReview.tabs.review.tabs.reviewSummary.reviewer.reviewerStatus.subDesc" />
              </Text>
              <Group align="center" justify="space-between">
                <Text fw={400} size="caption_l" c="dimmed">
                  <Translation tkey="protocolReview.tabs.review.tabs.reviewSummary.reviewer.reviewerStatus.desc" />
                </Text>
                <Badge
                  variant="default"
                  size="lg"
                  leftSection={<IconCalendar color="gray" size={16} />}
                  fw={400}
                  tt="none"
                  fz="caption_l"
                  className="flex flex-row items-center"
                >
                  <Translation tkey="protocolReview.tabs.review.tabs.reviewSummary.reviewer.reviewerStatus.deadline" />
                  {': '}
                  <Text span c="gray" fw={500} fz="caption_l">
                    {activeReview?.deadline
                      ? dayjs(new Date(activeReview?.deadline)).format(
                          dateFormat,
                        )
                      : '-'}
                  </Text>
                </Badge>
              </Group>
            </Stack>
          </Flex>

          <Divider mt="md" mb="md" />

          <ReviewerFeePaymentInfo reviewer={activeReview} />
        </Card>
      </Stack>
    </>
  );
}
