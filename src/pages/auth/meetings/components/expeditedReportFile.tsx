import downloadAuthFile from '@libs/downloadAuthFile';
import { Button, Group, Paper, Stack, Text, ThemeIcon } from '@mantine/core';
import { IconDownload, IconEye, IconFileTypePdf } from '@tabler/icons-react';
import dayjs from 'dayjs';

interface IExpeditedReportFileProps {
  // PDF endpoint: the IRC's report while scheduling, the meeting's snapshot afterwards
  url: string;
  count: number;
  // Approvals are counted after this date (the previous meeting); null: no earlier meeting
  since?: string | null;
}

/**
 * The expedited review report as one file to preview or download, instead of the
 * full list of approved protocols in the form.
 */
export default function ExpeditedReportFile({
  url,
  count,
  since,
}: IExpeditedReportFileProps) {
  const dateFormat = import.meta.env.VITE_DATE_FORMAT;
  const fileName = 'expedited-review-report.pdf';
  return (
    <Paper withBorder radius="lg" p="sm" data-testid="expedited-report-file">
      <Group justify="space-between" wrap="nowrap">
        <Group gap="sm" wrap="nowrap">
          <ThemeIcon variant="light" color="red" size="lg" radius="md">
            <IconFileTypePdf size={20} />
          </ThemeIcon>
          <Stack gap={0}>
            <Text fz="body_s" fw={500}>
              Expedited Review Report
            </Text>
            <Text fz="caption_l" c="dimmed">
              {count} protocol{count === 1 ? '' : 's'} approved by expedited
              review
              {since === undefined
                ? ''
                : since
                  ? ` since the meeting on ${dayjs(since).format(dateFormat)}`
                  : ' so far'}
              . Listed for information; no decision is needed.
            </Text>
          </Stack>
        </Group>
        <Group gap="xs" wrap="nowrap">
          <Button
            size="xs"
            variant="light"
            leftSection={<IconEye size={14} />}
            onClick={() => downloadAuthFile(url, 'preview', fileName)}
          >
            Preview
          </Button>
          <Button
            size="xs"
            variant="default"
            leftSection={<IconDownload size={14} />}
            onClick={() => downloadAuthFile(url, 'download', fileName)}
          >
            Download
          </Button>
        </Group>
      </Group>
    </Paper>
  );
}
