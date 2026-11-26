import Translation from '@components/Translation';
import TextValue from '@components/ViewComponents/TextValue';
import downloadAuthFile from '@libs/downloadAuthFile';
import {
  Button,
  Divider,
  Group,
  rem,
  Stack,
  Text,
  ThemeIcon,
} from '@mantine/core';
import {
  IconClipboardText,
  IconFileDescriptionFilled,
} from '@tabler/icons-react';
import { PostApprovalReport } from '../../../protocolPostApproval.interface';
export default function ProgressReportDetails({
  progressReport,
}: {
  progressReport: PostApprovalReport;
}) {
  return (
    <>
      <Stack gap="xs">
        <Text fz="body_s" fw={500}>
          <Translation tkey="postApproval.progressReports.reportDetails" />
        </Text>
        <Stack gap={0}>
          {progressReport.progress_reports.map((report, i) => {
            return (
              <Stack key={i} gap={0}>
                <Text fz="caption_l" fw={600} c="gray.7">
                  {report.question}
                </Text>
                <Text fz="caption_l" fw={500} c="dimmed">
                  {report.is_applicable ? 'Yes' : 'No'}
                </Text>
                {report.description && (
                  <TextValue label="" value={report.description} />
                )}
                {i !== progressReport.progress_reports.length - 1 && (
                  <Divider my={rem(8)} />
                )}
              </Stack>
            );
          })}
        </Stack>

        <Divider my={rem(8)} />

        <Stack gap={0}>
          <Group gap={0} align="center" justify="flex-start">
            <ThemeIcon c="gray.7" variant="transparent">
              <IconClipboardText size={16} />
            </ThemeIcon>
            <Text fz="caption_l" fw={600} c="gray.7">
              Summary of Progress Report
            </Text>
          </Group>
          <TextValue label="" value={progressReport.action_details} />
        </Stack>

        {progressReport.related_files.length > 0 && (
          <>
            <Divider my={rem(8)} />
            <Stack gap="xs">
              <Text fz="caption_l" fw={600} c="gray.7">
                Documents Attached
              </Text>
              <Button
                variant="outline"
                className="w-max border-gray-300"
                fw={400}
                leftSection={
                  <ThemeIcon size="sm" variant="transparent" color="blue">
                    <IconFileDescriptionFilled />
                  </ThemeIcon>
                }
                onClick={async () =>
                  await downloadAuthFile(progressReport.related_files[0].file)
                }
              >
                {progressReport.related_files[0].title}
              </Button>
            </Stack>
          </>
        )}
      </Stack>
    </>
  );
}
