import { IResponse } from '@/interface/api.interface';
import { ROUTEMAP } from '@/route-names';
import useFetch from '@hooks/useFetch';
import queryClient from '@libs/queryClient';
import {
  Alert,
  Button,
  Group,
  List,
  Paper,
  Stack,
  Text,
  ThemeIcon,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import {
  IconCalendarCheck,
  IconFileText,
  IconInfoCircle,
} from '@tabler/icons-react';
import { getApiErrorMessage, toastApiError } from '@utils/api.utils';
import { formatDate } from '@utils/date.utils';
import { useRolePermission } from '@utils/rolePermissions';
import { createRoutePath } from '@utils/route.utils';
import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import MeetingDocumentEditor from '../components/meetingDocumentEditor';
import { MeetingDetailsResponse } from '../meeting.interface';
import MeetingDetailsHeader from '../meetingDetails/components/meetingDetailsHeader';
import MeetingDetailsSkeleton, {
  MeetingDetailsError,
} from '../meetingDetails/components/meetingDetailsSkeleton';

/**
 * Step 2 of scheduling (or editing) a meeting: draft the agenda from the template, save
 * it, then schedule the meeting. Only then are members, guests and study teams told.
 */
export default function MeetingAgendaPage() {
  const { id: ircId, meetingId } = useParams<{
    id: string;
    meetingId: string;
  }>();
  const navigate = useNavigate();
  const { checkPermission } = useRolePermission({ ircId });
  const isSecretary = checkPermission(['secretary', 'secretary_admin']);
  const [showEditor, setShowEditor] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  const meetingQuery = useFetch<'get', IResponse<MeetingDetailsResponse>>(
    `/protocols/meetings/${meetingId}`,
    'get',
    { enabled: !!meetingId && isSecretary },
  );
  const meeting = meetingQuery.data?.data;

  const listPath = createRoutePath(
    { ircId: String(ircId) },
    ROUTEMAP.AUTH_MEETING_ROUTE,
  );
  const editPath = createRoutePath(
    { id: String(ircId), meetingId: String(meetingId) },
    ROUTEMAP.AUTH_MEETING_SCHEDULE_EDIT,
  );

  const confirm = useFetch<'post', Record<string, never>>(
    `protocols/meetings/${meetingId}/confirm-schedule/`,
    'post',
    {
      onSuccess: () => {
        notifications.show({
          color: 'green',
          title: 'Success!',
          message: isReschedule
            ? 'The meeting was rescheduled and everyone has been informed.'
            : 'The meeting is scheduled. Invitations and notifications have been sent.',
        });
        queryClient.refetchQueries({ queryKey: ['protocols/meetings/'] });
        queryClient.refetchQueries({
          queryKey: ['dwarf-protocol-object'],
          type: 'all',
        });
        navigate(listPath);
      },
      onError: toastApiError,
    },
  );

  const discardChanges = useFetch<'post', Record<string, never>>(
    `protocols/meetings/${meetingId}/discard-changes/`,
    'post',
    {
      onSuccess: () => {
        notifications.show({
          color: 'green',
          title: 'Changes discarded',
          message: 'The meeting keeps its current details.',
        });
        queryClient.refetchQueries({ queryKey: ['protocols/meetings/'] });
        navigate(listPath);
      },
      onError: toastApiError,
    },
  );

  if (!isSecretary) {
    return (
      <Navigate
        replace
        to={createRoutePath(
          { id: String(ircId), meetingId: String(meetingId) },
          ROUTEMAP.AUTH_MEETING_VIEW,
        )}
      />
    );
  }
  if (meetingQuery.isLoading) {
    return <MeetingDetailsSkeleton />;
  }
  if (meetingQuery.isError || !meeting) {
    return (
      <MeetingDetailsError
        message={getApiErrorMessage(meetingQuery.error)}
        onBack={() => navigate(listPath)}
      />
    );
  }

  const isDraft = meeting.status === 'draft';
  const isReschedule =
    meeting.status === 'scheduled' && !!meeting.has_unconfirmed_changes;
  const canEdit = isDraft || meeting.status === 'scheduled';
  const pending = meeting.pending_changes;
  // A reschedule with new details or protocols needs the agenda prepared again
  const isAgendaSaved = isReschedule
    ? !!pending?.agenda_saved_at || (!pending?.fields && !pending?.protocol_ids)
    : !!meeting.agenda_saved_at;
  const canConfirm = (isDraft || isReschedule) && isAgendaSaved && !isDirty;
  const editorOpen = showEditor || isAgendaSaved || isReschedule;

  const openConfirm = () =>
    modals.openConfirmModal({
      title: isReschedule ? 'Confirm the reschedule?' : 'Schedule the meeting?',
      centered: true,
      children: (
        <Text size="sm">
          {isReschedule
            ? 'Members, guests and the study teams of the listed protocols will be told about the changes, and asked to confirm their attendance again.'
            : 'The agenda will be shared, all IRC board members and guests will be invited, and the study teams of the listed protocols will be notified.'}
        </Text>
      ),
      labels: {
        confirm: isReschedule ? 'Confirm reschedule' : 'Schedule the meeting',
        cancel: 'Go back',
      },
      onConfirm: () => confirm.mutate({}),
    });

  return (
    <Paper bg="white" p="md" radius="xl">
      <MeetingDetailsHeader
        meeting={meeting}
        isEditable={canEdit}
        onBack={() => navigate(listPath)}
        onEdit={() => navigate(editPath)}
      />
      <Stack gap="md" mt="md">
        {isDraft && (
          <Alert
            color="orange"
            variant="light"
            icon={<IconInfoCircle />}
            title="Draft meeting"
          >
            The meeting details are saved. Nobody has been invited or notified
            yet. Draft the agenda and save it, then schedule the meeting.
          </Alert>
        )}
        {isReschedule && (
          <Alert
            color="orange"
            variant="light"
            icon={<IconInfoCircle />}
            title="Changes not yet sent"
          >
            The meeting keeps its current details until you confirm. Prepare the
            agenda with the new details, then confirm the reschedule to inform
            everyone.
            {!!meeting.pending_summary?.length && (
              <List size="sm" mt="xs">
                {meeting.pending_summary.map((line) => (
                  <List.Item key={line}>{line}</List.Item>
                ))}
              </List>
            )}
            {pending?.fields && (
              <Stack gap={2} mt="xs">
                <Text fz="caption_l" fw={600}>
                  New details
                </Text>
                {pending.fields.title && (
                  <Text fz="caption_l">Title: {pending.fields.title}</Text>
                )}
                {pending.fields.meeting_date && (
                  <Text fz="caption_l">
                    Date: {formatDate(pending.fields.meeting_date)}
                    {pending.fields.meeting_time
                      ? `, ${pending.fields.meeting_time.slice(0, 5)}`
                      : ''}
                  </Text>
                )}
                {(pending.fields.location || pending.fields.location_link) && (
                  <Text fz="caption_l">
                    Venue:{' '}
                    {[pending.fields.location, pending.fields.location_link]
                      .filter(Boolean)
                      .join(' · ')}
                  </Text>
                )}
              </Stack>
            )}
            <Button
              size="xs"
              variant="subtle"
              color="red"
              mt="xs"
              px={0}
              loading={discardChanges.isPending}
              onClick={() =>
                modals.openConfirmModal({
                  title: 'Discard the changes?',
                  children: (
                    <Text size="sm">
                      The meeting keeps its current details and agenda. Nobody
                      is notified.
                    </Text>
                  ),
                  labels: { confirm: 'Discard changes', cancel: 'Go back' },
                  confirmProps: { color: 'red' },
                  onConfirm: () => discardChanges.mutate({}),
                })
              }
            >
              Discard changes
            </Button>
          </Alert>
        )}

        {editorOpen ? (
          <MeetingDocumentEditor
            url={`/protocols/meetings/${meetingId}/agenda-draft/`}
            meetingId={meetingId as ID}
            title="Agenda"
            description="Generated from the agenda template with the protocols on this meeting. Edit it as needed and save."
            onDirtyChange={setIsDirty}
          />
        ) : (
          <Paper withBorder radius="lg" p="xl">
            <Stack align="center" gap="sm">
              <ThemeIcon size={48} radius="xl" variant="light">
                <IconFileText size={26} />
              </ThemeIcon>
              <Text fw={600}>Draft the meeting agenda</Text>
              <Text fz="caption_l" c="dimmed" ta="center" maw={460}>
                The agenda is prepared from the template with the protocols
                grouped by the reason they were listed for the meeting. You can
                edit it before saving.
              </Text>
              <Button
                leftSection={<IconFileText size={16} />}
                onClick={() => setShowEditor(true)}
                data-testid="draft-agenda-button"
              >
                Draft Agenda
              </Button>
            </Stack>
          </Paper>
        )}

        {(isDraft || isReschedule) && (
          <Paper
            withBorder
            radius="lg"
            p="md"
            style={{ position: 'sticky', bottom: 0, zIndex: 2 }}
          >
            <Group justify="space-between">
              <Text fz="caption_l" c="dimmed">
                {!isAgendaSaved
                  ? isReschedule
                    ? 'Save the agenda with the new details to confirm the reschedule.'
                    : 'Save the agenda to schedule the meeting.'
                  : isDirty
                    ? 'Save your changes to the agenda first.'
                    : 'The agenda is saved.'}
              </Text>
              <Group gap="sm">
                <Button variant="outline" onClick={() => navigate(listPath)}>
                  Close
                </Button>
                {isAgendaSaved && (
                  <Button
                    leftSection={<IconCalendarCheck size={16} />}
                    disabled={!canConfirm}
                    loading={confirm.isPending}
                    onClick={openConfirm}
                    data-testid="confirm-schedule-button"
                  >
                    {isReschedule
                      ? 'Confirm reschedule'
                      : 'Schedule the meeting'}
                  </Button>
                )}
              </Group>
            </Group>
          </Paper>
        )}
      </Stack>
    </Paper>
  );
}
