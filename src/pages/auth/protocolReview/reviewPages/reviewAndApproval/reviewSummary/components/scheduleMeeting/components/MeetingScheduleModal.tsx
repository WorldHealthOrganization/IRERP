import {
  IListReponse,
  IResponse,
  IResponseError,
} from '@/interface/api.interface';
import {
  IOpenMeeting,
  ProtocolReviewParams,
} from '@/interface/protocol.interface';
import useProtocolReview, {
  protocolReViewQueryOptions,
} from '@/queries/protocolQuery';
import { ROUTEMAP } from '@/route-names';
import FormElements from '@components/Form/Elements';
import useFetch from '@hooks/useFetch';
import useTranslation from '@hooks/useTranslation';
import queryClient from '@libs/queryClient';
import {
  ActionIcon,
  Button,
  Group,
  Radio,
  rem,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { IconX } from '@tabler/icons-react';
import { createRoutePath } from '@utils/route.utils';
import toastError from '@utils/toastError';
import dayjs from 'dayjs';
import { useState } from 'react';
import { NavigateFunction, useNavigate, useParams } from 'react-router-dom';

const PREFIX = 'protocolReview.tabs.review.tabs.reviewSummary.meeting.modal';

const meetingDate = (meeting: IOpenMeeting) =>
  dayjs(meeting.meeting_date).format('MMM D, YYYY');

export default function MeetingScheduleModal() {
  const { t } = useTranslation();
  const { id } = useParams<ProtocolReviewParams>();
  const [meetingReason, setMeetingReason] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const [protocolData] = useProtocolReview({ protocolId: id as ID });
  const managedMeeting = protocolData?.review_and_approval?.open_meeting
    ?.can_manage
    ? protocolData.review_and_approval.open_meeting
    : null;
  const passedMeeting = managedMeeting?.is_date_passed ? managedMeeting : null;
  const openMeeting = passedMeeting ? null : managedMeeting;
  // Never added to an open meeting without asking; the default keeps it for the next one
  const [addToOpenMeeting, setAddToOpenMeeting] = useState('keep');

  const protocolApproveMutation = useFetch<
    'post',
    IResponse<{
      detail: string;
      meeting: { id: ID; irc: ID; status: string } | null;
    }>
  >(`/protocols/about/${id}/mark-for-meeting/`, 'post', {
    enabled: !!id,
  });

  function handleSubmit() {
    try {
      if (!meetingReason) {
        setError('Meeting reason is required');
        return;
      }
      setError(null);

      const _payload = {
        reason: meetingReason,
        add_to_open_meeting: !!openMeeting && addToOpenMeeting === 'add',
      };
      protocolApproveMutation.mutate(_payload, {
        onSuccess: (response) => {
          queryClient.refetchQueries({
            queryKey: protocolReViewQueryOptions(id as ID).queryKey,
          });
          modals.close('meeting-schedule-modal');
          const meeting = response?.data?.data?.meeting;
          // A scheduled meeting changed: make sure the secretary follows it up
          if (openMeeting && meeting?.status === 'scheduled') {
            openAddedPendingModal(openMeeting, navigate, t);
          }
        },
      });
    } catch (err) {
      toastError(err as IResponseError);
    }
  }

  const meetingReasonQuery = useFetch<
    'get',
    IListReponse<{ id: ID; details: string; type: string }>
  >(`/protocols/fullboard-reasons/`, 'get');
  const meetingReasonOptions = (
    meetingReasonQuery?.data?.data?.results || []
  ).map((item, i) => ({
    key: item.id || i,
    value: String(item.id) || '',
    label: item.details || '',
  }));

  return (
    <Stack>
      <Group justify="space-between" wrap="nowrap" align="flex-start">
        <Stack gap={0}>
          <Title order={6} fw={600}>
            {t(
              'protocolReview.tabs.review.tabs.reviewSummary.meeting.modal.title',
            )}
          </Title>
          <Text fz="caption_l" c="dimmed" fw={400}>
            {t(
              'protocolReview.tabs.review.tabs.reviewSummary.meeting.modal.desc',
            )}
          </Text>
        </Stack>
        <ActionIcon
          variant="subtle"
          bg="gray.1"
          c="gray"
          radius="lg"
          p={rem(4)}
          onClick={() => modals.close('meeting-schedule-modal')}
        >
          <IconX size={rem(16)} />
        </ActionIcon>
      </Group>

      {/* @ts-expect-error type error on mantine */}
      <FormElements
        type="select"
        label={t(
          'protocolReview.tabs.review.tabs.reviewSummary.meeting.modal.reason.label',
        )}
        data={meetingReasonOptions}
        placeholder={t(
          'protocolReview.tabs.review.tabs.reviewSummary.meeting.modal.reason.placeholder',
        )}
        loading={
          meetingReasonQuery.isLoading || protocolApproveMutation.isPending
        }
        value={meetingReason}
        onChange={(v: string) => {
          setMeetingReason(v);
          if (v) setError(null);
        }}
        error={error}
        scrollAreaProps={{
          scrollbarSize: rem(12),
          type: 'always',
        }}
      />

      {passedMeeting && (
        <Text fz="caption_l" c="orange.9" data-testid="open-meeting-passed">
          {t(`${PREFIX}.openMeeting.datePassed`, {
            date: meetingDate(passedMeeting),
          })}
        </Text>
      )}
      {openMeeting && (
        <Radio.Group
          value={addToOpenMeeting}
          onChange={setAddToOpenMeeting}
          label={t(`${PREFIX}.openMeeting.label`)}
          description={
            addToOpenMeeting === 'add' && openMeeting.status === 'scheduled'
              ? t(`${PREFIX}.openMeeting.addScheduledHint`)
              : undefined
          }
        >
          <Stack gap="xs" mt="xs">
            <Radio value="keep" label={t(`${PREFIX}.openMeeting.keep`)} />
            <Radio
              value="add"
              label={t(`${PREFIX}.openMeeting.add`, {
                date: meetingDate(openMeeting),
              })}
            />
          </Stack>
        </Radio.Group>
      )}

      <Group justify="flex-end" mt={rem(8)}>
        <Button
          variant="default"
          type="button"
          size="sm"
          onClick={() => modals.close('meeting-schedule-modal')}
        >
          {t(
            'protocolReview.tabs.review.tabs.reviewSummary.meeting.modal.cancelButtonLabel',
          )}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="filled"
          onClick={handleSubmit}
          loading={protocolApproveMutation.isPending}
        >
          {t(
            'protocolReview.tabs.review.tabs.reviewSummary.meeting.modal.submitButtonLabel',
          )}
        </Button>
      </Group>
    </Stack>
  );
}

function openAddedPendingModal(
  meeting: IOpenMeeting,
  navigate: NavigateFunction,
  t: (key: string, options?: Record<string, unknown>) => string,
) {
  const modalId = 'meeting-added-pending-modal';
  modals.open({
    modalId,
    centered: true,
    title: t(`${PREFIX}.addedPending.title`),
    children: (
      <Stack>
        <Text fz="body_s">
          {t(`${PREFIX}.addedPending.desc`, { date: meetingDate(meeting) })}
        </Text>
        <Group justify="flex-end">
          <Button variant="default" onClick={() => modals.close(modalId)}>
            {t(`${PREFIX}.addedPending.later`)}
          </Button>
          <Button
            onClick={() => {
              modals.close(modalId);
              navigate(
                createRoutePath(
                  { id: String(meeting.irc), meetingId: String(meeting.id) },
                  ROUTEMAP.AUTH_MEETING_AGENDA,
                ),
              );
            }}
          >
            {t(`${PREFIX}.addedPending.goToMeeting`)}
          </Button>
        </Group>
      </Stack>
    ),
  });
}

export function handleOpenMeetingScheduleModal() {
  modals.open({
    modalId: 'meeting-schedule-modal',
    withCloseButton: false,
    size: rem(500),
    centered: true,
    children: <MeetingScheduleModal />,
  });
}
