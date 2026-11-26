import RichTextView from '@components/ViewComponents/RichTextView';
import { Group, Stack, Text } from '@mantine/core';
import { IconNotes } from '@tabler/icons-react';
import MeetingFileAction from './meetingFileAction';
import {
  MeetingDetailsEmpty,
  MeetingDetailsSection,
} from './meetingDetailsSection';

type TMeetingMinutesProps = {
  minute?: string | null;
  minuteFile?: string | null;
};

/** The minutes of a held meeting (they are drafted and edited before completing). */
export default function MeetingMinutes({
  minute,
  minuteFile,
}: TMeetingMinutesProps) {
  const hasMinutes = Boolean(minute?.trim() || minuteFile);

  return (
    <MeetingDetailsSection
      icon={<IconNotes size={16} />}
      title="Meeting Minutes"
      description="Minutes recorded for the meeting"
    >
      {hasMinutes ? (
        <Stack gap="sm">
          {minute?.trim() ? (
            <RichTextView
              label=""
              value={minute}
              fz="caption_l"
              c="dark.6"
              style={{ lineHeight: 1.7 }}
            />
          ) : (
            <Text fz="caption_l" c="dimmed">
              No minutes text was recorded for this meeting.
            </Text>
          )}
          <Group>
            <MeetingFileAction url={minuteFile} label="Download Minutes" />
          </Group>
        </Stack>
      ) : (
        <MeetingDetailsEmpty
          icon={<IconNotes size={18} />}
          message="No minutes were recorded for this meeting"
        />
      )}
    </MeetingDetailsSection>
  );
}
