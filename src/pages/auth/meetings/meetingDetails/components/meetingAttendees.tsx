import { Button, Grid, Group } from '@mantine/core';
import { IconUserCheck, IconUserOff, IconUsers } from '@tabler/icons-react';
import MeetingGuestList from '../../components/meetingGuestList';
import { MeetingGuests } from '../../meeting.interface';
import { AttendenceStatus } from '../../types/meetingStatusTypes';
import { partitionGuestsByType } from '../utils/meetingDetails.utils';
import { MeetingDetailsSection } from './meetingDetailsSection';

type TMeetingAttendeesProps = {
  guests: MeetingGuests[];
  isEditable: boolean;
  isSaving: boolean;
  onToggle: (values: AttendenceStatus) => void;
  onMarkAllPresent: () => void;
  onMarkAllAbsent: () => void;
};

export default function MeetingAttendees({
  guests,
  isEditable,
  isSaving,
  onToggle,
  onMarkAllPresent,
  onMarkAllAbsent,
}: TMeetingAttendeesProps) {
  const { internal, external } = partitionGuestsByType(guests);
  const hasGuests = guests.length > 0;

  const handleToggle = (guestId: number, isAttending: boolean) =>
    onToggle({ guest: guestId, present: isAttending });

  return (
    <MeetingDetailsSection
      icon={<IconUsers size={16} />}
      title="Meeting Attendees"
      action={
        isEditable && hasGuests ? (
          <Group gap="xs" wrap="nowrap">
            <Button
              size="xs"
              variant="light"
              bg="green.1"
              color="green.9"
              leftSection={<IconUserCheck size={14} />}
              onClick={onMarkAllPresent}
              loading={isSaving}
            >
              Mark all present
            </Button>
            <Button
              size="xs"
              variant="light"
              bg="gray.1"
              color="gray.9"
              leftSection={<IconUserOff size={14} />}
              onClick={onMarkAllAbsent}
              loading={isSaving}
            >
              Mark all absent
            </Button>
          </Group>
        ) : null
      }
    >
      <Grid>
        <MeetingGuestList
          title="IRC Board Members"
          guests={internal}
          onToggle={isEditable ? handleToggle : undefined}
          type="meeting"
        />
        <MeetingGuestList
          title="External Members"
          guests={external}
          onToggle={isEditable ? handleToggle : undefined}
          type="meeting"
        />
      </Grid>
    </MeetingDetailsSection>
  );
}
