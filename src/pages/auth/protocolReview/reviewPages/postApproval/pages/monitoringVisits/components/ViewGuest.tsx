import ProfileAvatar from '@components/profile/viewProfile';
import { Badge, Flex, Paper, Text } from '@mantine/core';
import { MeetingGuests } from '@pages/auth/meetings/meeting.interface';
import { PostApprovalReport } from '../../../protocolPostApproval.interface';
interface FinalReportDetailsProps {
  finalReport: PostApprovalReport;
}
export default function ViewGuest({ finalReport }: FinalReportDetailsProps) {
  const guest = (finalReport?.guests as MeetingGuests[]) || [];
  return (
    <>
      <Text fz="caption_l" fw={500}>
        Participant of visit
      </Text>
      {guest?.map((guest) => (
        <Paper radius="md" p={'md'} bg="gray.0">
          <Flex justify="space-between" align="start">
            <ProfileAvatar
              radius="full"
              userId={''}
              name={guest?.name}
              additionalNameElement={
                guest?.is_external && (
                  <Text c="dimmed" fz="caption_l">
                    {'(External)'}
                  </Text>
                )
              }
              detailsSlot={
                <>
                  <Badge
                    fz="caption_m"
                    radius="lg"
                    tt="none"
                    ta="center"
                    fw={500}
                    className="flex-shrink-0"
                    c={guest?.is_present ? 'green.9' : 'red.7'}
                    variant="filled"
                    bg={guest?.is_present ? 'green.1' : 'red.1'}
                  >
                    {guest?.is_present ? 'Present' : 'Absent'}
                  </Badge>
                </>
              }
              src={guest.image}
              disabled
            />
          </Flex>
        </Paper>
      ))}
    </>
  );
}
