import { Badge, Group, Stack, Text, ThemeIcon } from '@mantine/core';
import { IconCalendar, IconUser } from '@tabler/icons-react';
import normalizeCamelCase from '@utils/normalizeCamelCase';
import dayjs from 'dayjs';
import { PostApprovalReport } from '../../protocolPostApproval.interface';

interface ReportCardHeaderLeftComponentProps {
  reportData: PostApprovalReport;
}
export default function ReportCardHeaderLeftComponent({
  reportData,
}: ReportCardHeaderLeftComponentProps) {
  return (
    <Stack gap="xs" w="100%">
      <Group wrap="nowrap" w="100%" align="flex-start">
        <Text
          fz="body_s"
          fw={500}
          className="whitespace-normal break-words min-w-0"
        >
          {reportData.action_title}
        </Text>

        <Badge
          fz="caption_m"
          radius="lg"
          tt="none"
          ta="center"
          fw={500}
          className="flex-shrink-0"
          c={
            reportData.status === 'completed'
              ? 'green.9'
              : reportData.status === 'denied' ||
                  reportData.status === 'cancelled'
                ? 'red.7'
                : 'orange.9'
          }
          variant="filled"
          bg={
            reportData.status === 'completed'
              ? 'green.1'
              : reportData.status === 'denied' ||
                  reportData.status === 'cancelled'
                ? 'red.1'
                : 'orange.1'
          }
        >
          {normalizeCamelCase(reportData.status)}
        </Badge>
      </Group>
      <Group gap="lg">
        <Group c="dimmed" gap="xs">
          <ThemeIcon
            size="sm"
            fz="caption_l"
            variant="transparent"
            color="gray"
          >
            <IconCalendar />
          </ThemeIcon>
          <Text fz="caption_l">
            Requested on{' '}
            {dayjs(reportData.created_at).format(
              import.meta.env.VITE_DATE_FORMAT,
            )}
          </Text>
        </Group>
        <Group c="dimmed" gap="xs">
          <ThemeIcon
            size="sm"
            fz="caption_l"
            variant="transparent"
            color="gray"
          >
            <IconUser />
          </ThemeIcon>
          <Text fz="caption_l">By: {reportData.created_by_name}</Text>
        </Group>
      </Group>
    </Stack>
  );
}
