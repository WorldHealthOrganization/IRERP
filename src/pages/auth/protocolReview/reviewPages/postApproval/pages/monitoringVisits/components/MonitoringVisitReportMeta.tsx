import { Badge, Group, Stack, Text, ThemeIcon } from '@mantine/core';
import { IconCalendar, IconUser } from '@tabler/icons-react';
import normalizeCamelCase from '@utils/normalizeCamelCase';
import dayjs from 'dayjs';
import { PostApprovalReport } from '../../../protocolPostApproval.interface';

interface FinalReportMetaProps {
  finalReport: PostApprovalReport;
}
export default function MonitoringVisitReportMeta({
  finalReport,
}: FinalReportMetaProps) {
  return (
    <Stack gap="xs" className="grow">
      <Group>
        <Text fz="body_s" fw={500}>
          {finalReport.action_title}
        </Text>
        <Badge
          fz="caption_m"
          radius="lg"
          tt="none"
          ta="center"
          fw={500}
          c={finalReport.status === 'completed' ? 'green.9' : 'orange.9'}
          variant="filled"
          bg={finalReport.status === 'completed' ? 'green.1' : 'orange.1'}
        >
          {normalizeCamelCase(finalReport.status)}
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
            {dayjs(finalReport.created_at).format(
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
          <Text fz="caption_l">By: {finalReport.created_by_name}</Text>
        </Group>
      </Group>
    </Stack>
  );
}
