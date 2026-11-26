import downloadAuthFile from '@libs/downloadAuthFile';
import {
  Box,
  Button,
  Flex,
  Group,
  Stack,
  Text,
  ThemeIcon,
} from '@mantine/core';
import {
  IconCalendar,
  IconFileInvoice,
  IconMapPinFilled,
} from '@tabler/icons-react';
import { PostApprovalReport } from '../../../protocolPostApproval.interface';
import ViewGuest from './ViewGuest';

interface FinalReportDetailsProps {
  finalReport: PostApprovalReport;
}

export default function MonitoringVisitReportDetails({
  finalReport,
}: FinalReportDetailsProps) {
  return (
    <Stack>
      <Box>
        <Flex justify={'space-between'}>
          <Stack gap={4}>
            <Text fz="caption_l" fw={500}>
              Visit Agenda
            </Text>
            <Text fz="caption_l" c="dimmed">
              {`${finalReport.action_details ?? ''}`.replace(/<[^>]+>/g, '')}
            </Text>
          </Stack>
          <Stack gap={4}>
            <Group gap={4}>
              <ThemeIcon
                size="xs"
                fz="caption_m"
                c="dimmed"
                variant="transparent"
              >
                <IconCalendar size={14} />
              </ThemeIcon>
              <Text fz="caption_m" c="dimmed">
                {finalReport.meeting_date}
              </Text>
            </Group>
            <Group>
              <ThemeIcon
                size="xs"
                fz="caption_m"
                c="dimmed"
                variant="transparent"
              >
                <IconMapPinFilled size={14} />
              </ThemeIcon>
              <Text fz="caption_m" c="dimmed">
                {finalReport?.location}
              </Text>
            </Group>
          </Stack>
        </Flex>
      </Box>
      {finalReport?.meeting_decision && (
        <Box>
          <Text fz="caption_l" fw={500}>
            Visit Decision
          </Text>
          <Text fz="caption_l" c="dimmed" fw={400}>
            {finalReport.meeting_decision}
          </Text>
        </Box>
      )}
      <Stack gap={'xs'}>
        <Text fz="caption_l" fw={500}>
          Visit Documents
        </Text>
        {finalReport.visit_document?.map((doc, index) => (
          <Group key={index} gap="xs">
            <Button
              variant="default"
              leftSection={
                <ThemeIcon variant="subtle" size={16} c="blue">
                  <IconFileInvoice />
                </ThemeIcon>
              }
              fz="caption_s"
              fw={500}
              onClick={() => downloadAuthFile(doc.file)}
              size="xs"
            >
              {doc.title}
            </Button>
          </Group>
        ))}
      </Stack>
      <ViewGuest finalReport={finalReport} />
    </Stack>
  );
}
