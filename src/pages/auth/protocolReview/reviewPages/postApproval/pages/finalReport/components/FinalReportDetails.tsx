import TextValue from '@components/ViewComponents/TextValue';
import downloadAuthFile from '@libs/downloadAuthFile';
import { Box, Button, Stack, Text, ThemeIcon } from '@mantine/core';
import { IconFileDescriptionFilled } from '@tabler/icons-react';
import { PostApprovalReport } from '../../../protocolPostApproval.interface';

interface FinalReportDetailsProps {
  finalReport: PostApprovalReport;
}

export default function FinalReportDetails({
  finalReport,
}: FinalReportDetailsProps) {
  return (
    <Stack>
      <Box>
        <Text fz="body_s" fw={500}>
          Final Report Details
        </Text>
        <TextValue label="" value={finalReport.action_details} />
      </Box>
      <Stack gap="xs">
        <Text fz="body_s" fw={500}>
          Documents Attached
        </Text>
        {finalReport.related_files.length > 0 && (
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
              await downloadAuthFile(finalReport.related_files[0].file)
            }
          >
            {finalReport.related_files[0].title}
          </Button>
        )}
      </Stack>
    </Stack>
  );
}
