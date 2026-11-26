import { IRCExpiringTenure } from '@/interface/irc.interface';
import { TUser } from '@/validations/user.validation';
import FormElements from '@components/Form/Elements';
import ProfileAvatar from '@components/profile/viewProfile';
import Translation from '@components/Translation';
import useFetch from '@hooks/useFetch';
import useTranslation from '@hooks/useTranslation';
import { useUserQuery } from '@hooks/useUserQuery';
import queryClient from '@libs/queryClient';
import {
  ActionIcon,
  Alert,
  Box,
  Button,
  Group,
  Stack,
  Text,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { zodResolver } from '@utils/zodResolver';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import AppointmentDatePickerInput from '@pages/auth/ircRegister/ircMembership/components/appointmentDatePicker';
import { useAppSettings } from '@pages/auth/settings/platformConfig/hooks/AppSetting';
import { IconInfoCircle, IconX } from '@tabler/icons-react';
import { toastApiError } from '@utils/api.utils';
import { formatDateToApi } from '@utils/date.utils';
import { getNormalizedIRCRole } from '@utils/irc.utils';
import { omit } from '@utils/objectUtils';
import { prettyJoin } from '@utils/stringUtils';
import { UploadResponse } from '@utils/uploadFile';
import { z } from 'zod';

interface AssignAdminAppointment {
  appointment_date_start: Date | null;
  appointment_date_end: Date | null;
  appointment_letter: UploadResponse[] | null;
}

export default function AssignAdminModal({
  tenure,
  profile,
  role,
}: {
  tenure: IRCExpiringTenure;
  profile: TUser;
  role: string;
}) {
  const { t } = useTranslation();
  const userData = useUserQuery();
  const { settings } = useAppSettings('general');

  const ircName = tenure.irc_name || 'IRC';
  const roleLabel = getNormalizedIRCRole(role);
  const profileName = prettyJoin(
    profile?.first_name ?? '',
    profile?.middle_name ?? '',
    profile?.last_name ?? '',
  );

  const form = useForm<AssignAdminAppointment>({
    mode: 'controlled',
    initialValues: {
      appointment_date_start: null,
      appointment_date_end: null,
      appointment_letter: null,
    },
    validateInputOnChange: ['appointment_date_start', 'appointment_date_end'],
    validate: zodResolver(
      z.object({
        appointment_date_start: z
          .date()
          .nullable()
          .refine((date) => !!date, {
            message: t(
              'activeSummaryContent.manageTenure.appointmentDateMissing',
            ),
          }),
        appointment_date_end: z
          .date()
          .nullable()
          .refine((date) => !!date, {
            message: t(
              'activeSummaryContent.manageTenure.appointmentDateMissing',
            ),
          }),
        appointment_letter: z
          .array(z.custom<UploadResponse>())
          .nullable()
          .optional(),
      }),
    ),
  });

  const assignAdmin = useFetch<'post', unknown>(`/irc/members/`, 'post', {
    onSuccess() {
      queryClient.invalidateQueries({
        queryKey: ['/my-irc/tenure-expiring/'],
      });
      queryClient.invalidateQueries({
        queryKey: [`/profiles/${userData?.data?.data?.id}/can-extend-tenure/`],
      });
      notifications.show({
        color: 'green',
        title: (
          <Translation tkey="activeSummaryContent.manageTenure.assignSuccessTitle" />
        ),
        message: (
          <Translation tkey="activeSummaryContent.manageTenure.assignSuccessMessage" />
        ),
      });
      modals.close('assignAdminModal');
      modals.close('manageTenureModal');
    },
    onError: (error) => toastApiError(error),
  });

  function handleSubmit(values: AssignAdminAppointment) {
    assignAdmin.mutate({
      role,
      profile: profile?.id,
      irc: tenure.irc,
      appointment_date_start: formatDateToApi(values.appointment_date_start!),
      appointment_date_end: formatDateToApi(values.appointment_date_end!),
      appointment_letter:
        values.appointment_letter?.map((file) => file.id) ?? null,
      status: 'active',
    });
  }

  return (
    <form onSubmit={form.onSubmit(handleSubmit)}>
      <Stack>
        <Stack gap={2}>
          <Group justify="space-between" align="flex-start">
            <Text fz="body_l" fw={500} data-testid="assign-admin-modal-title">
              <Translation tkey="activeSummaryContent.manageTenure.assignConfirmTitle" />
            </Text>
            <ActionIcon
              data-testid="assign-admin-close-button"
              radius="xxl"
              variant="light"
              c="dimmed"
              size={24}
              onClick={() => modals.close('assignAdminModal')}
            >
              <IconX size={14} stroke={2} />
            </ActionIcon>
          </Group>
          <Text fz="body_s" c="dimmed">
            <Translation
              tkey="activeSummaryContent.manageTenure.assignConfirmDescription"
              options={{ name: profileName, role: roleLabel, IRC: ircName }}
            />
          </Text>
        </Stack>

        <ProfileAvatar
          src={profile?.image}
          alt={profileName}
          name={profileName}
          userId={profile?.id as ID}
          detailsSlot={<Text c="dimmed">{profile?.email}</Text>}
          disabled
        />

        <Alert
          variant="light"
          color="blue"
          radius="md"
          p="sm"
          data-testid="assign-admin-note"
          icon={<IconInfoCircle size={16} />}
        >
          <Text fz="body_s">
            <Translation
              tkey="activeSummaryContent.manageTenure.assignConfirmNote"
              options={{ name: profileName, role: roleLabel, IRC: ircName }}
            />
          </Text>
        </Alert>

        <Stack gap={4}>
          <AppointmentDatePickerInput
            id="assign-admin-appointment-date"
            date={String(settings?.standard_appointment_duration ?? '')}
            isRange
            value={[
              form.values.appointment_date_start,
              form.values.appointment_date_end,
            ]}
            onChange={([start, end]) => {
              form.setFieldValue('appointment_date_start', start);
              form.setFieldValue('appointment_date_end', end);
            }}
          />
          {(form.errors.appointment_date_start ||
            form.errors.appointment_date_end) && (
            <Text fz="xs" c="red" data-testid="assign-admin-date-error">
              {form.errors.appointment_date_start ||
                form.errors.appointment_date_end}
            </Text>
          )}
        </Stack>

        <Box data-testid="assign-admin-appointment-letter">
          <FormElements
            id="appointment_letter"
            type="browse-file"
            label={t(
              'activeSummaryContent.manageTenure.appointmentLetterLabel',
            )}
            accept={___ACCEPTED_FILE_EXTENSIONS__.join(',')}
            uploadPlaceholder={t(
              'activeSummaryContent.manageTenure.appointmentLetterButton',
            )}
            multiple={false}
            {...omit(form.getInputProps('appointment_letter'), [
              'defaultValue',
              'checked',
              'defaultChecked',
            ])}
          />
        </Box>

        <Group justify="flex-end">
          <Button
            variant="light"
            fz="caption_l"
            type="button"
            data-testid="assign-admin-cancel"
            onClick={() => modals.close('assignAdminModal')}
          >
            <Translation tkey="activeSummaryContent.manageTenure.cancel" />
          </Button>
          <Button
            fz="caption_l"
            type="submit"
            loading={assignAdmin.isPending}
            data-testid="assign-admin-submit"
          >
            <Translation tkey="activeSummaryContent.manageTenure.confirmAssign" />
          </Button>
        </Group>
      </Stack>
    </form>
  );
}
