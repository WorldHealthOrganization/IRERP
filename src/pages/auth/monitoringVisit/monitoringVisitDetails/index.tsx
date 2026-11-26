import { IResponse } from '@/interface/api.interface';
import { ROUTEMAP } from '@/route-names';
import { monitoringVisitDetailsFormSchema } from '@/validations/meeting.validation';
import FormElements from '@components/Form/Elements';
import RichTextView from '@components/ViewComponents/RichTextView';
import { FormValues } from '@hocs/withForm/devTools/FormValues';
import useFetch from '@hooks/useFetch';
import downloadAuthFile from '@libs/downloadAuthFile';
import queryClient from '@libs/queryClient';
import {
  Badge,
  Button,
  Divider,
  Grid,
  Group,
  Paper,
  rem,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { zodResolver } from '@utils/zodResolver';
import { notifications } from '@mantine/notifications';
import MeetingGuestList from '@pages/auth/meetings/components/meetingGuestList';
import {
  getBadgeBgColorStatus,
  getBadgeColorStatus,
} from '@pages/auth/meetings/utils/badgeStatusColor';
import {
  MeetingDetailsResponse,
  MeetingFormValues,
  MeetingProtocolFeedback,
} from '@pages/auth/meetings/meeting.interface';
import {
  AttendenceStatus,
  MeetingStatus,
} from '@pages/auth/meetings/types/meetingStatusTypes';
import {
  IconArrowRight,
  IconCalendar,
  IconFile,
  IconMapPin,
} from '@tabler/icons-react';
import { createRoutePath } from '@utils/route.utils';
import toastError from '@utils/toastError';
import { UploadResponse } from '@utils/uploadFile';
import dayjs from 'dayjs';
import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

export default function MonitoringVisitDetails() {
  const { monitoringId } = useParams<{ monitoringId: string }>();
  const navigate = useNavigate();
  const monitoringDetails = useFetch<'get', IResponse<MeetingDetailsResponse>>(
    `/protocols/meetings/${monitoringId}`,
    'get',
    { enabled: !!monitoringId },
    `type=visit`,
  ).data;

  const filterGuestsByType = (isExternal: boolean) =>
    monitoringDetails?.data?.guests.filter(
      (guest) => guest?.is_external === isExternal,
    );

  const internalGuests = filterGuestsByType(false);
  const externalGuests = filterGuestsByType(true);

  const form = useForm<MeetingProtocolFeedback>({
    mode: 'controlled',
    initialValues: {
      protocols: [],
      minute: '',
      visit_document: [],
    },
    validate: zodResolver(monitoringVisitDetailsFormSchema),
  });
  useEffect(() => {
    if (monitoringDetails?.data?.protocols) {
      form.setValues({
        protocols: monitoringDetails.data.protocols.map((p) => ({
          protocol: p.protocol.id,
          meeting_decision: p.meeting_decision,
        })),
      });
    }
  }, [monitoringDetails]);

  const monitoringVisitMutate = useFetch<'post', MeetingDetailsResponse>(
    `protocols/meetings/${monitoringId}/complete/`,
    'post',
    {
      onSuccess: () => {
        notifications.show({
          message: 'Monitoring Visit Details Successfully updated!',
          color: 'green',
        });
        queryClient.refetchQueries({
          queryKey: ['dwarf-protocol-object'],
          type: 'all',
        });
        navigate(
          ROUTEMAP.AUTH_MONITORING_ROUTE.replace(
            ':ircId',
            String(monitoringDetails?.data?.irc.id),
          ),
        );
      },
      onError: (error) => {
        if (error?.error) {
          toastError(error.error);
        }
      },
    },
  );

  function handleSubmit(values: MeetingProtocolFeedback) {
    // Transform visit_document before sending
    // The file input gives an array, or a single file when not multiple
    const visitDocument = values.visit_document as
      UploadResponse[] | UploadResponse | null | undefined;
    const transformedData = {
      protocols: values.protocols,
      minute: values.minute,
      visit_document: Array.isArray(visitDocument)
        ? visitDocument.map((item) => item.id)
        : visitDocument?.id
          ? [visitDocument.id]
          : [],
    };

    monitoringVisitMutate.mutate(transformedData);
  }

  const guestAttendence = useFetch<'post', MeetingFormValues>(
    `protocols/meetings/${monitoringId}/take-attendance/`,
    'post',
    {
      onSuccess: () => {
        notifications.show({
          message: 'Attendence is successfully updated!',
          color: 'green',
        });
        queryClient.invalidateQueries({
          queryKey: [`/protocols/meetings/${monitoringId}/`],
        });
      },
    },
  );

  const isScheduledStatus = monitoringDetails?.data?.status === 'scheduled';
  // The visit cannot be completed before its scheduled date
  const visitDate = monitoringDetails?.data?.meeting_date;
  const isBeforeVisitDate =
    !!visitDate && dayjs(visitDate).isAfter(dayjs(), 'day');
  function handleAttendence(values: AttendenceStatus) {
    if (!isScheduledStatus) return;
    guestAttendence.mutate(values);
  }

  return (
    <Paper bg="white" p="md" radius="xl">
      <Group justify="space-between" align="flex-start">
        <Stack gap={rem(2)} mb="xs">
          <Group gap="xs">
            <Title order={6}>Protocol Monitoring Visit</Title>
            <Badge
              tt="none"
              c={getBadgeColorStatus(
                monitoringDetails?.data?.status as MeetingStatus,
              )}
              bg={getBadgeBgColorStatus(
                monitoringDetails?.data?.status as MeetingStatus,
              )}
            >
              {monitoringDetails?.data?.status
                ? monitoringDetails.data.status.charAt(0).toUpperCase() +
                  monitoringDetails.data.status.slice(1)
                : ''}
            </Badge>
          </Group>

          <Text c="dimmed" fz="caption_l">
            Visit Number: {monitoringDetails?.data?.meeting_number}
          </Text>
          <Group gap="xs">
            <Badge
              variant="subtle"
              leftSection={<IconCalendar size={20} color="gray" />}
              p={0}
            >
              <Text c="dimmed" fz="caption_l">
                {monitoringDetails?.data?.meeting_date}
              </Text>
            </Badge>
            <Badge
              variant="subtle"
              leftSection={<IconMapPin size={20} color="gray" />}
              p={0}
              tt="none"
            >
              <Text c="dimmed" fz="caption_l">
                {monitoringDetails?.data?.location}
              </Text>
            </Badge>
          </Group>

          <Text c="dimmed" fz="caption_l">
            Scheduled By: {monitoringDetails?.data?.created_by.fullname}
          </Text>
        </Stack>
        <Group justify="flex-end">
          <Button
            variant="outline"
            size="md"
            onClick={() =>
              navigate(
                ROUTEMAP.AUTH_MONITORING_ROUTE.replace(
                  ':ircId',
                  String(monitoringDetails?.data?.irc.id),
                ),
              )
            }
          >
            Back
          </Button>
          {isScheduledStatus && (
            <Button
              rightSection={<IconArrowRight size={20} />}
              size="md"
              onClick={() =>
                navigate(
                  createRoutePath(
                    {
                      id: String(monitoringDetails?.data?.irc.id),
                      monitoringId: monitoringId as string,
                    },
                    ROUTEMAP.AUTH_MONITORING_SCHEDULE_EDIT,
                  ),
                )
              }
            >
              Edit
            </Button>
          )}
        </Group>
      </Group>
      <Divider my="sm" />

      <Text fz="body_m" fw={600}>
        Visit Team Members
      </Text>
      <Divider my="sm" />
      <Stack>
        <Grid>
          <MeetingGuestList
            title="IRC Board Members"
            guests={internalGuests || []}
            onToggle={(id, present) => handleAttendence({ guest: id, present })}
            type="visit"
          />
          <MeetingGuestList
            title="External Members"
            guests={externalGuests || []}
            onToggle={(id, present) => handleAttendence({ guest: id, present })}
            type="visit"
          />
        </Grid>
        <Stack gap={rem(6)}>
          <Text fz="body_m" fw={600}>
            Visit Agenda
          </Text>
          <RichTextView
            label=""
            value={monitoringDetails?.data?.agenda ?? ''}
          />
        </Stack>

        <Stack gap="xs">
          <Text fz="body_m" fw={600}>
            Protocols for Visit
          </Text>

          <Paper bg="gray.0" radius="md" p="md" mb="sm">
            {Array.isArray(monitoringDetails?.data?.protocols) &&
            monitoringDetails?.data?.protocols.length > 0 ? (
              monitoringDetails?.data?.protocols.map((protocol, index) => (
                <div key={index}>
                  <Text fz="body_s">{protocol.protocol.protocol_num}</Text>
                  <Text c="dimmed">{protocol.protocol.public_title}</Text>

                  {isScheduledStatus ? (
                    <>
                      <FormElements
                        type="text"
                        label="Feedback/Remarks"
                        placeholder="Type your feedback/remarks"
                        {...form.getInputProps(
                          `protocols.${index}.meeting_decision`,
                        )}
                      />
                    </>
                  ) : (
                    <>
                      <Text fz="caption_l" c="dimmed">
                        Feedback : {protocol?.meeting_decision}
                      </Text>
                    </>
                  )}
                </div>
              ))
            ) : (
              <Text fz="caption_l">-</Text>
            )}
          </Paper>
          {isScheduledStatus ? (
            <FormElements
              type="file"
              label="Visit Document (if any)"
              DropzoneProps={{
                accept: {
                  'application/pdf': ___ACCEPTED_PDF_FILE_EXTENSIONS__,
                  'application/msword': ___ACCEPTED_WORD_FILE_EXTENSIONS__,
                },
                multiple: true,
              }}
              buttonContent="Upload Visit Document"
              {...form.getInputProps('visit_document')}
            />
          ) : (
            (monitoringDetails?.data?.visit_document?.length ?? 0) > 0 && (
              <Button
                variant="outline"
                bg="none"
                w="fit-content"
                leftSection={<IconFile color="gray" size={24} />}
                style={{
                  borderColor: 'gray',
                }}
                onClick={async () => {
                  const file =
                    monitoringDetails?.data?.visit_document?.[0]?.file;
                  if (file) await downloadAuthFile(file);
                }}
              >
                Visit Report
              </Button>
            )
          )}
        </Stack>

        <FormValues form={form} mode="controlled" formState="" />
        {isScheduledStatus && (
          <Group justify="flex-end">
            <Button
              variant="outline"
              onClick={() =>
                navigate(
                  ROUTEMAP.AUTH_MONITORING_ROUTE.replace(
                    ':ircId',
                    // @ts-expect-error ts(2769)
                    monitoringDetails?.data?.irc.id as string,
                  ),
                )
              }
            >
              Cancel
            </Button>
            {isBeforeVisitDate && (
              <Text fz="caption_l" c="dimmed" data-testid="complete-visit-hint">
                The visit can be completed on or after{' '}
                {dayjs(visitDate).format('MMM D, YYYY')}.
              </Text>
            )}
            <Button
              type="submit"
              disabled={isBeforeVisitDate}
              // @ts-expect-error ts(2769)
              onClick={form.onSubmit(handleSubmit)}
            >
              Save & Close
            </Button>
          </Group>
        )}
      </Stack>
    </Paper>
  );
}
