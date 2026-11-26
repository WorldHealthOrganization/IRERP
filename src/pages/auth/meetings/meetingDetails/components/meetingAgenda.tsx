import RichTextView from '@components/ViewComponents/RichTextView';
import { Group, Stack, Text } from '@mantine/core';
import { IconNotes } from '@tabler/icons-react';
import MeetingFileAction from './meetingFileAction';
import {
  MeetingDetailsEmpty,
  MeetingDetailsSection,
} from './meetingDetailsSection';

type TMeetingAgendaProps = {
  agenda?: string | null;
  agendaFile?: string | null;
};

export default function MeetingAgenda({
  agenda,
  agendaFile,
}: TMeetingAgendaProps) {
  const hasAgenda = Boolean(agenda?.trim() || agendaFile);

  return (
    <MeetingDetailsSection
      icon={<IconNotes size={16} />}
      title="Meeting Agenda"
      description="Topics that were planned for discussion"
    >
      {hasAgenda ? (
        <Stack gap="sm">
          {agenda?.trim() ? (
            <RichTextView
              label=""
              value={agenda}
              fz="caption_l"
              c="dark.6"
              style={{ lineHeight: 1.7 }}
            />
          ) : (
            <Text fz="caption_l" c="dimmed">
              No agenda text was provided for this meeting.
            </Text>
          )}
          <Group>
            <MeetingFileAction url={agendaFile} label="Download Agenda" />
          </Group>
        </Stack>
      ) : (
        <MeetingDetailsEmpty
          icon={<IconNotes size={18} />}
          message="No agenda was shared for this meeting"
          hint="An agenda file or notes can be attached while scheduling the meeting."
        />
      )}
    </MeetingDetailsSection>
  );
}
