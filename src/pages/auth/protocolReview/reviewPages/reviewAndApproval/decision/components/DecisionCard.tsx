import { IProtocolReviewer } from '@/interface/protocol.interface';
import Translation from '@components/Translation';
import { Avatar, Badge, Card, Group, rem, Stack, Text } from '@mantine/core';
import { IconCalendar } from '@tabler/icons-react';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import dayjs from 'dayjs';

export default function DecisionCard({ data }: { data: IProtocolReviewer }) {
  const dateFormat = import.meta.env.VITE_DATE_FORMAT;
  return (
    <Card
      radius="xxl"
      bg="white"
      withBorder
      shadow="sm"
      className="shadow shadow-[var(--mantine-color-gray-1)]"
    >
      <Stack justify="flex-start">
        <Group justify="space-between" align="flex-start">
          <Group gap={rem(8)}>
            <Avatar
              src={data.reviewer_img}
              name={data.reviewer_name}
              radius="full"
            />
            <Stack gap={0}>
              <Text fw={500} fz="caption_l">
                {data.reviewer_name}
              </Text>
              <Text fw={400} fz="caption_l" c="dimmed">
                {normalizeSnakeCase(data.reviewer_role) || '-'}
              </Text>
            </Stack>
          </Group>
        </Group>
        <Group justify="space-between" align="flex-start" wrap="nowrap">
          <Text
            fw={500}
            fz="body_s"
            className="overflow-auto flex-wrap text-wrap"
          >
            {data.reviewer_comment || '-'}
          </Text>
          <Badge
            variant="default"
            size="lg"
            leftSection={<IconCalendar color="gray" size={16} />}
            tt="none"
            fw={400}
            fz="caption_l"
            className="flex flex-row items-center"
          >
            <Translation tkey="protocolReview.tabs.review.tabs.decision.decisionDate" />
            {': '}
            <Text span c="gray" fw={500} fz="caption_l">
              {dayjs(data?.review_submitted_date).format(dateFormat) || '-'}
            </Text>
          </Badge>
        </Group>
      </Stack>
    </Card>
  );
}
