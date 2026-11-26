import { IResponse } from '@/interface/api.interface';
import { ROUTEMAP } from '@/route-names';
import { monitoringFormSchema } from '@/validations/meeting.validation';
import FormElements from '@components/Form/Elements';
import withForm from '@hocs/withForm';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import useFetch from '@hooks/useFetch';
import {
  Button,
  Collapse,
  Divider,
  Grid,
  Group,
  Paper,
  rem,
  Stack,
  Text,
} from '@mantine/core';
import { zodResolver } from '@utils/zodResolver';
import { useDisclosure } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import { MeetingFormValues } from '@pages/auth/meetings/meeting.interface';
import GuestDetails from '@pages/auth/meetings/meetingForm/components/guestDetails';
import SelectProtocolsReview from '@pages/auth/meetings/meetingForm/components/selectProtocolsReview';
import GuestMultiSelect from '@pages/auth/monitoringVisit/components/guestMultiSelect';
import { IconArrowLeft } from '@tabler/icons-react';
import toastError from '@utils/toastError';
import dayjs from 'dayjs';
import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

function ScheduleMonitoringForm({ form }: PropsWithForm<MeetingFormValues>) {
  const { id, monitoringId } = useParams<{
    id: string;
    monitoringId: string;
  }>();
  const [opened, { toggle }] = useDisclosure(monitoringId ? true : false, {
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

  const monitoringData = useFetch<'get', IResponse<Record<string, unknown>>>(
    `/protocols/meetings/${monitoringId}`,
    'get',
    {
      enabled: !!monitoringId,
    },
    `type=visit`,
  );

  useEffect(() => {
    form.setFieldValue('irc', id as string);
  }, [id]);

  useEffect(() => {
    if (monitoringId && monitoringData?.data?.data) {
      // API shape: `irc` is an object, unlike the form's IRC id
      const md = monitoringData?.data?.data as unknown as Omit<
        MeetingFormValues,
        'irc' | 'protocols'
      > & {
        irc?: { id: ID };
        protocols?: { protocol?: { id: ID } }[];
      };

      const monitoringValues = {} as MeetingFormValues;
      monitoringValues.title = md?.title;
      monitoringValues.meeting_date = md?.meeting_date;
      monitoringValues.event_type = md?.event_type;
      monitoringValues.location = md?.location;
      monitoringValues.agenda = md?.agenda;
      monitoringValues.protocols = md?.protocols?.map((protocol) =>
        String(protocol?.protocol?.id),
      );
      monitoringValues.irc = String(md?.irc?.id);

      form.setValues({
        ...form.values,
        guests: [],
        team_guests: [],
      });

      const internalGuests =
        md?.guests
          ?.filter((guest) => !guest.is_external)
          ?.map((guest) => ({
            id: guest?.profile,
            name: guest?.name,
            email: guest?.email,
            role: guest?.role || 'IRC Member',
            profile: guest?.profile,
            phone: guest?.phone,
          })) || [];

      // Profile ids from the API are numeric, as the form schema expects
      monitoringValues.team_guests =
        internalGuests as unknown as MeetingFormValues['team_guests'];

      (md?.guests || []).forEach((guest) => {
        if (guest.is_external) {
          if (form.getValues().guests.some((g) => g.email === guest.email))
            return;
          form.insertListItem('guests', {
            email: guest.email,
            name: guest.name,
            phone: guest.phone,
            profile: guest.profile ? String(guest.profile) : null,
          });
        }
      });

      form.setValues(monitoringValues);
      form.resetDirty(monitoringValues);
    }
  }, [monitoringData?.data?.data]);

  const navigate = useNavigate();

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
            {monitoringId ? 'Edit' : ''} Schedule Monitoring Visit
          </Text>
          <Text c="dimmed" fz="caption_l">
            Create a new monitoring visit for inspection of ongoing protocols
          </Text>
        </Stack>
      </Group>
      <Stack>
        <Grid>
          <Grid.Col span={6}>
            <FormElements
              type="text"
              label="Visit Title"
              placeholder="Full Board Review"
              {...form.getInputProps('title')}
            />
          </Grid.Col>
          <Grid.Col span={6}>
            <FormElements
              type="date-picker"
              label="Visit Date"
              placeholder="Pick a date.."
              clearable
              minDate={new Date()}
              {...form.getInputProps('meeting_date')}
            />
          </Grid.Col>

          <Grid.Col span={12}>
            <FormElements
              type="text"
              label="Visit Location"
              placeholder="Conference Room A"
              {...form.getInputProps('location')}
            />
          </Grid.Col>
        </Grid>
        {/* Invitation to all IRC Board Members */}
        <Paper bg="gray.0" radius="xl" p="md" w="100%">
          <Stack gap="xs">
            <GuestMultiSelect form={form} id={id as string} />

            <Button
              w="fit-content"
              type="button"
              size="compact-md"
              fz="caption_m"
              radius="md"
              onClick={toggle}
            >
              Add External Guests
            </Button>
          </Stack>
        </Paper>
        {/* Guest Details */}
        <Collapse in={opened}>
          <GuestDetails form={form} />
        </Collapse>

        <SelectProtocolsReview form={form} id={id as ID} type="visit" />

        <FormElements
          type="rich-text"
          label="Visits Agenda"
          minHeight={200}
          withToolbar
          placeholder="Visit agenda..."
          {...form.getInputProps('agenda')}
        />
      </Stack>

      <Divider my="sm" />
      <Grid>
        <Grid.Col span={6}>
          <Button
            w="100%"
            variant="outline"
            onClick={() => navigate(`/auth/monitoring/${id}`)}
          >
            Cancel
          </Button>
        </Grid.Col>
        <Grid.Col span={6}>
          <Button w="100%" type="submit">
            {monitoringId
              ? 'Edit Montoring Visit'
              : 'Schedule a Monitoring Visit'}
          </Button>
        </Grid.Col>
      </Grid>
    </Paper>
  );
}

const EnhancedMonitoringForm = withForm<MeetingFormValues>({
  mode: 'controlled',
  url: '/protocols/meetings/schedule/',
  initialValues: {
    title: '',
    meeting_date: '',
    meeting_time: '',
    event_type: 'in_person',
    location: '',
    agenda: '',
    team_guests: [],
    guests: [],
    protocols: [],
    irc: '',
  },
  validate: zodResolver(monitoringFormSchema),
  submitButton: {
    custom: true,
  },
  // @ts-expect-error - fix later
  transformValues(data) {
    const allGuests = [
      ...(data.team_guests || []).map((member) => ({
        ...member,
        is_external: false,
      })),
      ...(data.guests || []).map((guest) => ({ ...guest, is_external: true })),
    ];
    const meeting = {
      ...data,
      meeting_date: dayjs(data.meeting_date).format('YYYY-MM-DD'),

      guests: allGuests,
      type: 'visit',
      meeting_time: null,

      protocols: Array.isArray(data.protocols)
        ? data.protocols.map((item) => String(item))
        : [],
    };
    return meeting;
  },
  postSubmissionOptions: {
    onSuccess: (_, { navigate }) => {
      notifications.show({
        color: 'green',
        title: 'Success!',
        message: 'Monitoring Visit is successfully scheduled!',
      });
      navigate(
        ROUTEMAP.AUTH_MONITORING_ROUTE.replace(
          ':ircId',
          // @ts-expect-error - fix later
          _?.data?.irc?.id as string,
        ),
      );
    },
    onError: (error) => {
      if (!error?.error) return;
      toastError(error.error);
    },
  },
})({ Component: ScheduleMonitoringForm });

export default EnhancedMonitoringForm;
