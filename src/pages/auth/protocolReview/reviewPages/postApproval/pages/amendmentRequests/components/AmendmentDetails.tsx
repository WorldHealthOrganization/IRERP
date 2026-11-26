import { Box, Stack, Text } from '@mantine/core';
import { PostApprovalReport } from '../../../protocolPostApproval.interface';

interface AmendmentDetailsProps {
  amendment: PostApprovalReport;
}

export default function AmendmentDetails({ amendment }: AmendmentDetailsProps) {
  return (
    <Stack>
      <Box>
        <Text fz="caption_l" fw={500}>
          Amendment Details
        </Text>
        <Text fz="caption_l" c="dimmed">
          {amendment.action_details}
        </Text>
      </Box>
      {amendment?.action_taken && (
        <Box>
          <Text fz="caption_l" fw={500}>
            Declination Reason
          </Text>
          <Text fz="caption_l" c="dimmed">
            {amendment.action_taken}
          </Text>
        </Box>
      )}
    </Stack>
  );
}
