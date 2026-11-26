import { Button, Group, Paper, Text } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import dayjs from 'dayjs';
import { MeetingProtocolFeedback } from '../../meeting.interface';

type TMeetingDetailsActionsProps = {
  form: UseFormReturnType<MeetingProtocolFeedback>;
  isSubmitting: boolean;
  isCompleting: boolean;
  // The decisions and the minutes are saved (and unchanged since)
  canComplete: boolean;
  hasOutcome: boolean;
  onSubmit: (values: MeetingProtocolFeedback) => void;
  onComplete: () => void;
  onCancel: () => void;
  /** The meeting cannot be completed before this date */
  meetingDate?: string;
};

export default function MeetingDetailsActions({
  form,
  isSubmitting,
  isCompleting,
  canComplete,
  hasOutcome,
  onSubmit,
  onComplete,
  onCancel,
  meetingDate,
}: TMeetingDetailsActionsProps) {
  const isBeforeMeetingDate =
    !!meetingDate && dayjs(meetingDate).isAfter(dayjs(), 'day');

  return (
    <Paper
      withBorder
      radius="lg"
      p="md"
      style={{
        position: 'sticky',
        bottom: 0,
        zIndex: 2,
        boxShadow: '0 -4px 12px rgba(0, 0, 0, 0.04)',
      }}
    >
      <Group justify="space-between" gap="sm">
        <Text fz="caption_l" c="dimmed">
          {!hasOutcome
            ? 'Record the decision on each protocol and save to generate the minutes.'
            : isBeforeMeetingDate
              ? `The meeting can be completed on or after ${dayjs(meetingDate).format('MMM D, YYYY')}.`
              : canComplete
                ? 'Decisions and minutes are saved.'
                : 'Save the decisions and the minutes to complete the meeting.'}
        </Text>
        <Group gap="sm">
          <Button
            variant="outline"
            onClick={onCancel}
            disabled={isSubmitting || isCompleting}
          >
            Cancel
          </Button>
          <Button
            variant={hasOutcome ? 'light' : 'filled'}
            loading={isSubmitting}
            onClick={() => form.onSubmit(onSubmit)()}
            data-testid="save-outcome-button"
          >
            {hasOutcome ? 'Save decisions' : 'Save'}
          </Button>
          {hasOutcome && (
            <Button
              loading={isCompleting}
              disabled={!canComplete || isBeforeMeetingDate}
              onClick={onComplete}
              data-testid="complete-meeting-button"
            >
              Complete Meeting
            </Button>
          )}
        </Group>
      </Group>
    </Paper>
  );
}
