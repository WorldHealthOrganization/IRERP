import { Alert, Box, Text } from '@mantine/core';
import { IconInfoCircle } from '@tabler/icons-react';

export default function ApplicantDetailsSidebarComp() {
  return (
    <Box my="sm">
      <Text fz="caption_l" fw={600}>
        Applicant Details
      </Text>
      <Alert
        icon={<IconInfoCircle color="gray" />}
        c="transparent"
        bg="transparent"
      >
        <Text c="dimmed" fz="caption_l">
          Automatically linked to your user account.
        </Text>
      </Alert>
    </Box>
  );
}
