import { IResponse } from '@/interface/api.interface';
import { ROUTEMAP } from '@/route-names';
import { meetingDetailsFormSchema } from '@/validations/meeting.validation';
import useFetch from '@hooks/useFetch';
import queryClient from '@libs/queryClient';
import { useForm } from '@mantine/form';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import { toastApiError } from '@utils/api.utils';
import { useRolePermission } from '@utils/rolePermissions';
import { createRoutePath } from '@utils/route.utils';
import { zodResolver } from '@utils/zodResolver';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  MeetingDetailsResponse,
  MeetingProtocolFeedback,
} from '../../meeting.interface';
import { AttendenceStatus } from '../../types/meetingStatusTypes';

const EDITABLE_ROLES = ['secretary', 'secretary_admin'];

export function useMeetingDetails() {
  const { meetingId, id: ircId } = useParams<{
    meetingId: string;
    id: string;
  }>();
  const navigate = useNavigate();
  const { role } = useRolePermission({ ircId });

  const detailsQueryKey = useMemo<[string, undefined]>(
    () => [`/protocols/meetings/${meetingId}/`, undefined],
    [meetingId],
  );

  const detailsQuery = useFetch<'get', IResponse<MeetingDetailsResponse>>(
    `/protocols/meetings/${meetingId}`,
    'get',
    { enabled: !!meetingId },
  );

  const meeting = detailsQuery.data?.data;
  const isLoading = detailsQuery.isLoading;
  const isError = detailsQuery.isError;

  const isEditable =
    EDITABLE_ROLES.includes(role) && meeting?.status === 'scheduled';

  const form = useForm<MeetingProtocolFeedback>({
    mode: 'controlled',
    initialValues: {
      protocols: [],
      visit_document: [],
    },
    validate: zodResolver(meetingDetailsFormSchema),
  });

  /**
   * Seed the form once per meeting. The ref guard keeps it idempotent under
   * StrictMode and, crucially, stops a background refetch (e.g. after an
   * attendance toggle) from overwriting minutes the user has already typed.
   */
  const seededMeetingIdRef = useRef<number | null>(null);
  const [seededId, setSeededId] = useState<number | null>(null);

  useEffect(() => {
    if (!meeting) return;
    if (seededMeetingIdRef.current === meeting.id) return;
    seededMeetingIdRef.current = meeting.id;
    const values = {
      protocols: meeting.protocols.map((protocol) => ({
        protocol: protocol.protocol.id,
        decision: protocol.decision ?? null,
        technical_issues: protocol.technical_issues ?? '',
        ethical_issues: protocol.ethical_issues ?? '',
        informed_consent_issues: protocol.informed_consent_issues ?? '',
        meeting_decision: protocol.meeting_decision ?? '',
      })),
      visit_document: [],
    };
    form.setValues(values);
    form.resetDirty(values);
    setSeededId(meeting.id);
  }, [meeting]);

  /**
   * Readiness must not depend on form values — deriving it from them meant the
   * first keystroke in the minutes box blanked the page to a skeleton.
   */
  const isReady = Boolean(meeting) && seededId === meeting?.id;

  const listsPath = createRoutePath(
    { ircId: String(meeting?.irc?.id ?? ircId) },
    ROUTEMAP.AUTH_MEETING_ROUTE,
  );
  const editPath = createRoutePath(
    { id: String(meeting?.irc?.id ?? ircId), meetingId: String(meetingId) },
    ROUTEMAP.AUTH_MEETING_SCHEDULE_EDIT,
  );
  const agendaPath = createRoutePath(
    { id: String(meeting?.irc?.id ?? ircId), meetingId: String(meetingId) },
    ROUTEMAP.AUTH_MEETING_AGENDA,
  );

  // Step 1 of completing: record the decisions; the minutes are generated from them
  const saveOutcome = useFetch<
    'post',
    Pick<MeetingProtocolFeedback, 'protocols'>
  >(`protocols/meetings/${meetingId}/outcome/`, 'post', {
    onSuccess: () => {
      notifications.show({
        title: 'Decisions saved',
        message:
          'Review the generated minutes, save them, then complete the meeting.',
        color: 'green',
      });
      form.resetDirty();
      queryClient.invalidateQueries({ queryKey: detailsQueryKey });
      queryClient.invalidateQueries({
        queryKey: [`/protocols/meetings/${meetingId}/minutes-draft/`],
      });
    },
    onError: toastApiError,
  });

  const completeMeeting = useFetch<'post', Record<string, never>>(
    `protocols/meetings/${meetingId}/complete/`,
    'post',
    {
      onSuccess: () => {
        notifications.show({
          title: 'Success!',
          message: 'The meeting is completed.',
          color: 'green',
        });
        queryClient.refetchQueries({
          queryKey: ['dwarf-protocol-object'],
          type: 'all',
        });
        queryClient.refetchQueries({ queryKey: ['protocols/meetings/'] });
        navigate(listsPath);
      },
      onError: toastApiError,
    },
  );

  const takeAttendance = useFetch<'post', AttendenceStatus>(
    `protocols/meetings/${meetingId}/take-attendance/`,
    'post',
    {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: detailsQueryKey });
      },
    },
  );

  /**
   * Flips guest presence in the cached response straight away so the toggle
   * feels instant, and hands back a rollback to run if the save fails.
   */
  const setPresenceOptimistically = useCallback(
    (guestIds: number[], present: boolean) => {
      const previous =
        queryClient.getQueryData<IResponse<MeetingDetailsResponse>>(
          detailsQueryKey,
        );

      queryClient.setQueryData<IResponse<MeetingDetailsResponse>>(
        detailsQueryKey,
        (old) => {
          if (!old?.data?.guests) return old;
          return {
            ...old,
            data: {
              ...old.data,
              guests: old.data.guests.map((guest) =>
                guestIds.includes(guest.id)
                  ? { ...guest, is_present: present }
                  : guest,
              ),
            },
          };
        },
      );

      return () => queryClient.setQueryData(detailsQueryKey, previous);
    },
    [detailsQueryKey],
  );

  const onToggleAttendance = (values: AttendenceStatus) => {
    if (!isEditable) return;
    const rollback = setPresenceOptimistically([values.guest], values.present);
    takeAttendance.mutate(values, {
      onError: (error) => {
        rollback();
        toastApiError(error);
      },
    });
  };

  const markMany = (present: boolean) => {
    if (!isEditable || !meeting) return;
    const targetIds = meeting.guests
      .filter((guest) => guest.is_present !== present)
      .map((guest) => guest.id);
    if (!targetIds.length) return;

    const label = present ? 'present' : 'absent';
    const rollback = setPresenceOptimistically(targetIds, present);
    notifications.show({
      id: 'bulk-attendance',
      loading: true,
      title: 'Updating attendance',
      message: `Marking ${targetIds.length} guest(s) as ${label}…`,
      autoClose: false,
      withCloseButton: false,
    });

    Promise.all(
      targetIds.map((guest) =>
        takeAttendance.mutateAsync({ guest, present }).catch((error) => {
          rollback();
          toastApiError(error);
          throw error;
        }),
      ),
    )
      .then(() => {
        notifications.update({
          id: 'bulk-attendance',
          loading: false,
          color: 'green',
          title: 'Success!',
          message: `All guests marked as ${label}.`,
          autoClose: 3000,
        });
      })
      .catch(() => {
        notifications.update({
          id: 'bulk-attendance',
          loading: false,
          color: 'red',
          title: 'Could not update attendance',
          message: 'Some guests were not updated. Please try again.',
          autoClose: 4000,
        });
      });
  };

  const onMarkAllPresent = () => markMany(true);
  const onMarkAllAbsent = () => markMany(false);

  const onSubmit = (values: MeetingProtocolFeedback) => {
    saveOutcome.mutate({ protocols: values.protocols });
  };

  // Step 2: the decisions and the edited minutes are saved, so completion needs no body
  const onComplete = () =>
    modals.openConfirmModal({
      title: 'Complete this meeting?',
      centered: true,
      children:
        'The recorded decisions and the saved minutes become final, and the minutes are shared as a PDF.',
      labels: { confirm: 'Complete meeting', cancel: 'Go back' },
      onConfirm: () => completeMeeting.mutate({}),
    });

  return {
    meeting,
    isLoading,
    isError,
    isReady,
    error: detailsQuery.error,
    isEditable,
    isSubmitting: saveOutcome.isPending,
    isCompleting: completeMeeting.isPending,
    isSavingAttendance: takeAttendance.isPending,
    form,
    listsPath,
    editPath,
    onToggleAttendance,
    onMarkAllPresent,
    onMarkAllAbsent,
    onSubmit,
    onComplete,
    agendaPath,
    onCancel: () => navigate(listsPath),
    onEdit: () => navigate(editPath),
    onOpenAgenda: () => navigate(agendaPath),
  };
}

export type TMeetingDetailsPage = ReturnType<typeof useMeetingDetails>;
