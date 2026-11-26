import TextValue from '@components/ViewComponents/TextValue';
import downloadAuthFile from '@libs/downloadAuthFile';
import { Box, Button, Stack, Text, ThemeIcon } from '@mantine/core';
import { IconFileDescriptionFilled } from '@tabler/icons-react';
import { PostApprovalReport } from '../../../protocolPostApproval.interface';

interface DeviationDetailsProps {
  deviation: PostApprovalReport;
}

export default function DeviationDetails({ deviation }: DeviationDetailsProps) {
  return (
    <Stack>
      <Box>
        <Text fz="caption_l" fw={500}>
          Deviation Details
        </Text>
        <TextValue label="" value={deviation.action_details} />
      </Box>
      <Stack gap="xs">
        <Text fz="caption_l" fw={500}>
          Documents Attached
        </Text>
        {deviation.related_files.length > 0 && (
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
              await downloadAuthFile(deviation.related_files[0].file)
            }
          >
            {deviation.related_files[0].title}
          </Button>
        )}
      </Stack>
    </Stack>
  );
}
