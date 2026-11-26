import { IResponse } from '@/interface/api.interface';
import { ROUTEMAP } from '@/route-names';
import { meetingFormSchema } from '@/validations/meeting.validation';
import FormElements from '@components/Form/Elements';
import withForm from '@hocs/withForm';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import useFetch from '@hooks/useFetch';
import {
  Button,
  Collapse,
  Divider,
  Flex,
  Grid,
  Group,
  Paper,
  Radio,
  rem,
  Stack,
  Text,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import { IconArrowLeft } from '@tabler/icons-react';
import { createRoutePath } from '@utils/route.utils';
import toastError from '@utils/toastError';
import { zodResolver } from '@utils/zodResolver';
import dayjs from 'dayjs';
import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  MeetingDetailsResponse,
  MeetingFormValues,
} from '../meeting.interface';
import GuestDetails from './components/guestDetails';
import SelectProtocolsReview from './components/selectProtocolsReview';

// API shape: protocols and irc are objects, unlike the form's ids
type MeetingApiValues = Omit<MeetingFormValues, 'irc' | 'protocols'> & {
  irc?: { id: ID };
  protocols?: { protocol?: { id: ID } }[];
};

function ScheduleMettingForm({ form }: PropsWithForm<MeetingFormValues>) {
  const navigate = useNavigate();
  const { id, meetingId } = useParams<{
    id: string;
    meetingId: string;
  }>();
  const [opened, { toggle }] = useDisclosure(meetingId ? true : false, {
    onOpen: () => {
      if (form.getValues().guests?.length === 0) {
        form.insertListItem('guests', {
          email: '',
          name: '',
          phone: '',
          profile: null,
        });
      }
    },
  });

  const meetingData = useFetch<'get', IResponse<Record<string, unknown>>>(
    `/protocols/meetings/${meetingId}`,
    'get',
    {
      enabled: !!meetingId,
    },
  );

  useEffect(() => {
    form.setFieldValue('irc', id as string);
    // Editing saves the same meeting instead of creating another one
    if (meetingId) form.setFieldValue('id', meetingId);
  }, [id, meetingId]);

  useEffect(() => {
    if (meetingId && meetingData?.data?.data) {
      const saved = meetingData?.data?.data as MeetingFormValues &
        Pick<MeetingDetailsResponse, 'pending_changes'>;
      // Continue from the unconfirmed edits of a scheduled meeting, if any
      const pending = saved.pending_changes;
      const md = {
        ...saved,
        ...(pending?.fields ?? {}),
        ...(pending?.protocol_ids
          ? {
              protocols: pending.protocol_ids.map((pid) => ({
                protocol: { id: pid },
              })),
            }
          : {}),
        ...(pending?.guests
          ? {
              guests: pending.guests.map((guest) => ({
                ...guest,
                is_external: true,
              })),
            }
          : {}),
      } as unknown as MeetingApiValues;

      const meetingValues = {} as MeetingFormValues;
      meetingValues.title = md?.title;
      meetingValues.meeting_date = md?.meeting_date;
      meetingValues.meeting_time = md?.meeting_time;
      meetingValues.event_type = md?.event_type;
      meetingValues.location = md?.location;
      meetingValues.location_link = md?.location_link;
      meetingValues.protocols = md?.protocols?.map((protocol) =>
        String(protocol?.protocol?.id),
      );
      meetingValues.irc = String(md?.irc?.id);

      // getValues() reads the live form, not this render's snapshot, and the
      // id is set again so the save edits this meeting instead of creating one
      form.setValues({
        ...form.getValues(),
        ...meetingValues,
        id: meetingId ?? '',
        guests: [],
      });

      (md?.guests || []).forEach((guest) => {
        if (!guest.is_external) return;

        if (form.getValues().guests.some((g) => g.email === guest.email))
          return;

        form.insertListItem('guests', {
          email: guest.email,
          name: guest.name,
          phone: guest.phone,
          profile: guest.profile ? String(guest.profile) : null,
        });
      });

      form.resetDirty({
        ...meetingValues,
        id: meetingId ?? '',
        guests: form.getValues().guests,
      });
    }
  }, [meetingData?.data?.data, meetingId]);

  return (
    <Paper bg="white" p="md" radius="lg">
      <Group justify="flex-start" align="flex-start">
        <IconArrowLeft
          style={{
            cursor: 'pointer',
          }}
          onClick={() => navigate(-1)}
        />
        <Stack gap={rem(0)} mb="xs">
          <Text fz="body_m" fw="500">
            {meetingId ? 'Edit' : 'Schedule'} Full Board Review Meeting
          </Text>
          <Text c="dimmed" fz="caption_l">
            Save the meeting details, then draft the agenda. Nobody is invited
            until you schedule the meeting.
          </Text>
        </Stack>
      </Group>
      <Stack>
        <Grid p={'md'} gutter={'lg'}>
          <Grid.Col span={6}>
            <FormElements
              type="text"
              label="Meeting Title"
              placeholder="Full Board Review"
              {...form.getInputProps('title')}
            />
          </Grid.Col>
          <Grid.Col span={6}>
            <FormElements
              type="date-picker"
              label="Meeting Date"
              placeholder="Pick a date.."
              clearable
              valueFormat="DD/MM/YYYY"
              minDate={new Date()}
              {...form.getInputProps('meeting_date')}
            />
          </Grid.Col>
          <Grid.Col span={6}>
            <FormElements
              type="time"
              label="Meeting Time"
              placeholder="Full Board Review"
              {...form.getInputProps('meeting_time')}
            />
          </Grid.Col>
          <Grid.Col span={6}>
            <FormElements
              type="radiogroup"
              label="Meeting Type"
              color="blue"
              {...form.getInputProps('event_type')}
            >
              <Flex gap="xs">
                <Radio
                  variant="outline"
                  color="blue"
                  size="sm"
                  value="in_person"
                  label="In Person"
                />
                <Radio
                  variant="outline"
                  color="blue"
                  size="sm"
                  value="virtual"
                  label="Virtual"
                />
                <Radio
                  variant="outline"
                  color="blue"
                  size="sm"
                  value="hybrid"
                  label="Hybrid"
                />
              </Flex>
            </FormElements>
          </Grid.Col>
          {(form.getValues().event_type === 'in_person' ||
            form.getValues().event_type === 'hybrid') && (
            <Grid.Col span={12}>
              <FormElements
                type="text"
                label="Meeting Location"
                placeholder="Conference Room A"
                {...form.getInputProps('location')}
              />
            </Grid.Col>
          )}
          {(form.getValues().event_type === 'virtual' ||
            form.getValues().event_type === 'hybrid') && (
            <Grid.Col span={12}>
              <FormElements
                type="text"
                label="Meeting Link"
                placeholder="type meeting link.."
                {...form.getInputProps('location_link')}
              />
            </Grid.Col>
          )}
        </Grid>
        {/* Invitation to all IRC Board Members */}
        <Stack px={'md'}>
          <Paper bg="gray.0" radius="xl" p={'sm'} w="100%">
            <Stack gap="xs">
              <Stack gap={rem(4)}>
                <Text fz="caption_l" fw={500}>
                  Invitation to all IRC Board Members
                </Text>
                <Text c="dimmed" fz="body_s">
                  All IRC Board Members will receive an automatic invitation
                  once the meeting is scheduled (after the agenda is saved).
                </Text>
              </Stack>
              <Button w="fit-content" onClick={toggle}>
                Add Invities
              </Button>
            </Stack>
          </Paper>
          {/* Guest Details */}
          <Collapse in={opened}>
            <GuestDetails form={form} />
          </Collapse>
        </Stack>
        <Stack px={'md'}>
          <SelectProtocolsReview form={form} id={id as ID} type="meeting" />
        </Stack>
      </Stack>
      <Divider my="sm" />
      <Grid justify="flex-end">
        <Grid.Col span={3}>
          <Button
            w="100%"
            variant="outline"
            onClick={() => navigate(`/auth/meeting/${id}`)}
          >
            Cancel
          </Button>
        </Grid.Col>
        <Grid.Col span={3}>
          <Button w="100%" type="submit" data-testid="meeting-save-button">
            Save
          </Button>
        </Grid.Col>
      </Grid>
    </Paper>
  );
}

const EnhancedMeetingsForm = withForm<MeetingFormValues>({
  mode: 'controlled',
  url: '/protocols/meetings/save/',
  initialValues: {
    id: '',
    title: '',
    meeting_date: '',
    meeting_time: '',
    event_type: 'in_person',
    location: '',
    guests: [],
    protocols: [],
    irc: '',
  },
  validate: zodResolver(meetingFormSchema),
  submitButton: {
    custom: true,
  },
  transformValues(data) {
    // The agenda is drafted on the next page, so the form does not send it

    const { agenda, id, ...rest } = data;
    const meeting = {
      ...rest,
      ...(id ? { id } : {}),
      meeting_date: dayjs(data.meeting_date).format('YYYY-MM-DD'),
      guests: Array.isArray(data.guests) ? data.guests : [],
      protocols: Array.isArray(data.protocols)
        ? data.protocols.map((item) => String(item))
        : [],
    };
    return meeting;
  },
  postSubmissionOptions: {
    onSuccess: (response, { navigate }) => {
      notifications.show({
        color: 'green',
        title: 'Saved',
        message: 'Meeting details saved. Now draft the agenda.',
      });
      // @ts-expect-error - the response shape is not typed by withForm
      const meeting = response?.data as { id: ID; irc: { id: ID } };
      navigate(
        createRoutePath(
          { id: String(meeting?.irc?.id), meetingId: String(meeting?.id) },
          ROUTEMAP.AUTH_MEETING_AGENDA,
        ),
      );
    },
    onError: (error) => {
      // withForm already shows the error in development; avoid a second toast
      if (!error?.error || import.meta.env.DEV) return;
      toastError(error.error);
    },
  },
})({ Component: ScheduleMettingForm });

export default EnhancedMeetingsForm;
