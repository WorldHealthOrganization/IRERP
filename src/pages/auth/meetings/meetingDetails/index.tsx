import { FormValues } from '@hocs/withForm/devTools/FormValues';
import { Alert, Button, List, Paper, Stack } from '@mantine/core';
import { IconInfoCircle } from '@tabler/icons-react';
import { isBeforeDate } from '@utils/date.utils';
import { useState } from 'react';
import MeetingDocumentEditor from '../components/meetingDocumentEditor';
import { getApiErrorMessage } from '@utils/api.utils';
import { useMeetingDetails } from './hooks/useMeetingDetails';
import MeetingAgenda from './components/meetingAgenda';
import MeetingAttendees from './components/meetingAttendees';
import MeetingDetailsActions from './components/meetingDetailsActions';
import MeetingDetailsHeader from './components/meetingDetailsHeader';
import MeetingDetailsSkeleton, {
  MeetingDetailsError,
} from './components/meetingDetailsSkeleton';
import MeetingMinutes from './components/meetingMinutes';
import MeetingProtocolsReview from './components/meetingProtocolsReview';

export default function MeetingDetails() {
  const {
    meeting,
    isLoading,
    isError,
    isReady,
    error,
    isEditable,
    isSubmitting,
    isSavingAttendance,
    form,
    onToggleAttendance,
    onMarkAllPresent,
    onMarkAllAbsent,
    onSubmit,
    onComplete,
    isCompleting,
    onCancel,
    onEdit,
    onOpenAgenda,
  } = useMeetingDetails();
  const [minutesDirty, setMinutesDirty] = useState(false);
  const minutesOutOfDate = isBeforeDate(
    meeting?.minute_saved_at,
    meeting?.outcome_saved_at,
  );

  if (isLoading || (meeting && !isReady)) {
    return <MeetingDetailsSkeleton />;
  }

  if (isError || !meeting) {
    return (
      <MeetingDetailsError
        message={getApiErrorMessage(error)}
        onBack={onCancel}
      />
    );
  }

  return (
    <Paper bg="white" p="md" radius="xl">
      <MeetingDetailsHeader
        meeting={meeting}
        isEditable={isEditable}
        onBack={onCancel}
        onEdit={onEdit}
      />

      <Stack gap="md" mt="md">
        {(meeting.status === 'draft' || meeting.has_unconfirmed_changes) && (
          <Alert
            color="orange"
            variant="light"
            icon={<IconInfoCircle />}
            title={
              meeting.status === 'draft'
                ? 'Draft meeting'
                : 'Changes not yet sent'
            }
          >
            {meeting.status === 'draft'
              ? 'This meeting is not scheduled yet. Nobody has been invited.'
              : 'The meeting changed after it was scheduled and the participants have not been told yet. Update the agenda and confirm the change, or discard it from the agenda page.'}
            {meeting.status !== 'draft' &&
              !!meeting.pending_summary?.length && (
                <List size="sm" mt="xs">
                  {meeting.pending_summary.map((line) => (
                    <List.Item key={line}>{line}</List.Item>
                  ))}
                </List>
              )}
            <Button size="xs" variant="light" mt="xs" onClick={onOpenAgenda}>
              {meeting.status === 'draft'
                ? 'Go to agenda'
                : 'Update agenda and confirm'}
            </Button>
          </Alert>
        )}
        <MeetingAttendees
          guests={meeting.guests ?? []}
          isEditable={isEditable}
          isSaving={isSavingAttendance}
          onToggle={onToggleAttendance}
          onMarkAllPresent={onMarkAllPresent}
          onMarkAllAbsent={onMarkAllAbsent}
        />

        <MeetingAgenda
          agenda={meeting.agenda}
          agendaFile={meeting.agenda_file}
        />

        <MeetingProtocolsReview
          meetingId={meeting.id}
          protocols={meeting.protocols}
          expeditedApproved={meeting.expedited_approved_protocols}
          isEditable={isEditable}
          form={form}
        />

        {isEditable && meeting.outcome_saved_at ? (
          <MeetingDocumentEditor
            url={`/protocols/meetings/${meeting.id}/minutes-draft/`}
            meetingId={meeting.id}
            title="Minutes"
            description="Generated from the attendance and the decisions recorded above. Edit as needed and save, then complete the meeting."
            onDirtyChange={setMinutesDirty}
            outOfDate={minutesOutOfDate}
          />
        ) : (
          !isEditable && (
            <MeetingMinutes
              minute={meeting.minute}
              minuteFile={meeting.minute_file}
            />
          )
        )}

        {isEditable && (
          <MeetingDetailsActions
            form={form}
            isSubmitting={isSubmitting}
            isCompleting={isCompleting}
            canComplete={
              !!meeting.minute_saved_at &&
              !minutesOutOfDate &&
              !minutesDirty &&
              !form.isDirty()
            }
            hasOutcome={!!meeting.outcome_saved_at}
            onSubmit={onSubmit}
            onComplete={onComplete}
            onCancel={onCancel}
            meetingDate={meeting.meeting_date}
          />
        )}

        <FormValues form={form} mode="controlled" formState="" />
      </Stack>
    </Paper>
  );
}
