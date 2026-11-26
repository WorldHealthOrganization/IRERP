import { IResponse, IResponseError } from '@/interface/api.interface';
import {
  IRCMember,
  IRCMemberShipValidationValue,
} from '@/validations/irc.validation';
import { TFile } from '@/validations/misc.validation';
import ProtectedImage from '@components/ProtectedImage';
import { redinessScoreQueryOption } from '@configs/queries/redinessScoreQueryOption';
import useFetch from '@hooks/useFetch';
import cax from '@libs/cax';
import queryClient from '@libs/queryClient';
import {
  ActionIcon,
  Box,
  Button,
  Divider,
  FileButton,
  Grid,
  Group,
  rem,
  Select,
  Stack,
  Text,
  Tooltip,
  useMantineTheme,
} from '@mantine/core';
import { DatePickerInput } from '@mantine/dates';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import { useAppSettings } from '@pages/auth/settings/platformConfig/hooks/AppSetting';
import {
  IconAlertTriangleFilled,
  IconCalendar,
  IconFileText,
  IconNotes,
  IconPlus,
  IconTrash,
  IconX,
} from '@tabler/icons-react';
import { UseQueryResult } from '@tanstack/react-query';
import { getRoleDisplayLabel } from '@utils/irc.utils';
import toastError from '@utils/toastError';
import upload, { UploadResponse } from '@utils/uploadFile';
import { AxiosError, AxiosResponse } from 'axios';
import dayjs from 'dayjs';
import { useState } from 'react';
import AppointmentDatePickerInput from './components/appointmentDatePicker';

interface membershipModalInterface {
  member: IRCMember;
  postApproval?: boolean;
  refetchValidation?: UseQueryResult['refetch'];
  refetchMembers?: UseQueryResult['refetch'];
  onSuccess?: () => void;
  isNew?: boolean;
  isMe?: boolean;
  filterStatus?: string;
}

interface Appointment {
  appointment_date_start: Date | null;
  appointment_date_end: Date | null;
  appointment_letter: string[] | number[] | null;
  fileName?: string | null;
  role?: string | null;
}

const MembershipModal = ({
  member,
  postApproval,
  onSuccess,
  filterStatus,
  refetchValidation,
  refetchMembers,
  isMe,
  isNew = false,
}: membershipModalInterface) => {
  const theme = useMantineTheme();
  const [addNewAppoinment, setAddNewAppoinment] = useState<boolean>(false);

  const [currentAppoinment, setCurrentAppoinment] = useState<Appointment>({
    appointment_date_start: member?.appointment_date_start
      ? dayjs(member?.appointment_date_start).toDate()
      : null,
    appointment_date_end: member?.appointment_date_end
      ? dayjs(member?.appointment_date_end).toDate()
      : null,
    // @ts-expect-error fix later
    appointment_letter:
      Array.isArray(member?.appointment_letter) &&
      member?.appointment_letter.length > 0
        ? [(member?.appointment_letter as unknown as TFile[])?.[0]?.id]
        : null,
    role: member?.role ? member?.role : null,
  });

  const [newAppoinment, setNewAppoinment] = useState<Appointment>({
    appointment_date_start: null,
    appointment_date_end: null,
    appointment_letter: null,
    role: member.role ? member.role : null,
  });

  const ROLES = __IRC_ROLES__
    .concat(__ADDITIONAL_IRC_ROLES__)
    .filter((role) => {
      if (isMe) {
        return ['admin', 'secretary_admin'].includes(role.value);
      }
      return true;
    });

  const deleteFutureRole = useFetch<
    'delete',
    IResponse<Record<string, unknown>>,
    IResponseError
  >(`/irc/members/`, 'delete', {
    onSuccess() {
      notifications.show({
        color: 'green',
        title: 'Success!',
        message: 'Future role  successfully deleted!',
      });
      queryClient.invalidateQueries({
        queryKey: ['/irc/members/', `irc=${member.irc}`],
      });

      queryClient.refetchQueries(
        redinessScoreQueryOption(member.irc ?? 'loading'),
      );
      onSuccess?.();
      modals.close('membershipModal');
      refetchValidation?.();
      refetchMembers?.();
    },
    onError: (error) => {
      if (!error?.error) return;
      toastError(error.error);
    },
  });

  const updateMember = useFetch<'patch', IResponse<Record<string, unknown>>>(
    `/irc/members/${member.id}`,
    'patch',
    {
      withId: true,
      onSuccess() {
        notifications.show({
          color: 'green',
          title: 'Success!',
          message: 'IRC Member successfully updated!',
        });
        queryClient.invalidateQueries({
          queryKey: ['/irc/members/', `irc=${member.irc}`],
        });

        queryClient.refetchQueries(
          redinessScoreQueryOption(member.irc ?? 'loading'),
        );
        onSuccess?.();
        modals.close('membershipModal');
        refetchValidation?.();
        refetchMembers?.();
      },
      onError: (error) => {
        if (!error?.error) return;
        toastError(error.error);
      },
    },
  );

  const addMember = useFetch<'post', IResponse<Record<string, unknown>>>(
    `/irc/members/`,
    'post',
    {
      onSuccess() {
        queryClient.refetchQueries({ queryKey: ['/irc/members/'] });
        queryClient.refetchQueries({ queryKey: [`irc=${member.irc}`] });
        queryClient.refetchQueries(
          redinessScoreQueryOption(member.irc ?? 'loading'),
        );
        queryClient.fetchQuery({
          queryKey: [`/irc/${member.irc}/membership-validation/`, null],
          queryFn: () =>
            cax()
              .get(`/irc/${member.irc}/membership-validation/`)
              .then(
                (
                  res: AxiosResponse<
                    IResponse<{ [key: string]: IRCMemberShipValidationValue }>
                  >,
                ) => res.data,
              )
              .catch((err) => {
                throw (err as AxiosError).response?.data as IResponseError;
              }),
        });
        modals.close('add-member');
        modals.close('membershipModal');
        refetchValidation?.();
        refetchMembers?.();
      },
      onError: (error) => {
        if ('error' in error) toastError(error?.error);
      },
    },
  );

  const { settings } = useAppSettings('general');

  const handleSubmit = async () => {
    const formatDate = (date?: string | Date | null) =>
      date ? dayjs(date).format('YYYY-MM-DD') : null;

    if (isNew) {
      if (!currentAppoinment.appointment_date_start) {
        notifications.show({
          title: 'Missing Start Date',
          message: 'Please select an appointment start date and end date.',
          color: 'red',
        });
        return;
      }
      if (!currentAppoinment.appointment_letter) {
        notifications.show({
          title: 'Missing Appointment Letter',
          message: 'Please upload an appointment letter.',
          color: 'red',
        });
        return;
      }

      await addMember.mutateAsync({
        role: member.role,
        profile: member?.profile?.id,
        irc: member?.irc,
        appointment_date_start: formatDate(
          currentAppoinment.appointment_date_start,
        ),
        appointment_date_end: formatDate(
          currentAppoinment.appointment_date_end,
        ),
        appointment_letter: currentAppoinment.appointment_letter || null,
        status: 'active',
      });
      return;
    }

    if (postApproval) {
      if (!newAppoinment.appointment_date_start) {
        notifications.show({
          title: 'Missing Start Date',
          message: 'Please select an appointment start date and end date.',
          color: 'red',
        });
        return;
      }
      if (!newAppoinment.appointment_letter) {
        notifications.show({
          message: 'Please upload an appointment letter.',
          color: 'red',
        });
        return;
      }

      addMember.mutate({
        id: member.id,
        appointment_date_start: formatDate(
          newAppoinment.appointment_date_start,
        ),
        irc: member?.irc,
        profile: member?.profile?.id,
        appointment_date_end: formatDate(newAppoinment.appointment_date_end),
        appointment_letter: newAppoinment.appointment_letter || null,
        role: newAppoinment.role,
      });
    } else {
      if (!currentAppoinment.appointment_date_start) {
        notifications.show({
          title: 'Missing Start Date',
          message: 'Please select an appointment start date and end date.',
          color: 'red',
        });
        return;
      }
      if (!currentAppoinment.appointment_letter) {
        notifications.show({
          title: 'Missing Appointment Letter',
          message: 'Please upload an appointment letter.',
          color: 'red',
        });
        return;
      }

      updateMember.mutate({
        id: member.id,
        appointment_date_start: formatDate(
          currentAppoinment.appointment_date_start,
        ),
        appointment_date_end: formatDate(
          currentAppoinment.appointment_date_end,
        ),
        appointment_letter: currentAppoinment.appointment_letter || null,
        role: currentAppoinment.role,
      });
    }
  };

  return (
    <Stack>
      <Group justify="space-between" align="flex-start">
        <Group>
          <ProtectedImage
            type="avatar"
            color="cyan"
            radius="xxl"
            src={member?.profile?.image}
          >
            {member?.profile?.first_name?.charAt(0).toUpperCase()}
            {member?.profile?.middle_name?.charAt(0).toUpperCase()}
            {member?.profile?.last_name?.charAt(0).toUpperCase()}
          </ProtectedImage>
          <Text fz="body_m" fw={600}>
            {member?.profile?.first_name} {member?.profile?.middle_name}{' '}
            {member?.profile?.last_name}
          </Text>
        </Group>

        <ActionIcon
          radius="xxl"
          variant="light"
          c="dimmed"
          size={24}
          onClick={() => modals.closeAll()}
          aria-label="Close"
          title="Close"
        >
          <IconX size={14} stroke={2} />
        </ActionIcon>
      </Group>
      <Group>
        <Text fz="caption_l" c="dimmed">
          {filterStatus === 'active' ? 'Current Role' : 'Past Role'}
        </Text>
        <Divider
          style={{
            flex: 1,
          }}
        />
      </Group>

      {/* Form Fields Section */}
      <Grid>
        {/* Appointment Letter Upload Field */}
        <Grid.Col span={4} w="100%">
          <FileButton
            accept={
              'application/pdf, application/msword, application/vnd.openxmlformats-officedocument.wordprocessingml.document'
            }
            onChange={(file: File | null) =>
              upload(file ? [file] : [], {
                onChange(f: UploadResponse | UploadResponse[] | ID[] | null) {
                  if (!Array.isArray(f)) {
                    setCurrentAppoinment((prev) => ({
                      ...prev,
                      appointment_letter: f?.id ? [f.id as string] : null,
                      fileName: f?.title || null,
                    }));
                  }
                },
              })
            }
          >
            {(props) => (
              <Button
                disabled={!!postApproval}
                variant="outline"
                size="sm"
                fullWidth
                c={
                  member?.appointment_letter?.length > 0 ||
                  currentAppoinment?.appointment_letter
                    ? 'blue.8'
                    : ''
                }
                fw={500}
                bg={
                  member?.appointment_letter?.length > 0 ||
                  currentAppoinment?.appointment_letter
                    ? 'blue.2'
                    : ''
                }
                fz="caption_l"
                leftSection={
                  member?.appointment_letter?.length > 0 ||
                  currentAppoinment?.appointment_letter ? (
                    <IconNotes color="blue" size={18} />
                  ) : (
                    <IconPlus size={18} />
                  )
                }
                style={{
                  border: '1px solid var(--mantine-color-gray-3)',
                }}
                {...props}
              >
                {currentAppoinment?.fileName
                  ? currentAppoinment?.fileName
                  : member?.appointment_letter?.[0]?.title
                    ? member?.appointment_letter?.[0]?.title
                    : 'Appointment Letter'}
              </Button>
            )}
          </FileButton>
        </Grid.Col>

        {/* Role Select Field */}
        <Grid.Col span={3}>
          <Select
            disabled={!!postApproval}
            allowDeselect={false}
            size="sm"
            value={
              currentAppoinment?.role ? currentAppoinment?.role : member?.role
            }
            data={ROLES}
            onChange={(value) =>
              setCurrentAppoinment((prev) => ({
                ...prev,
                role: value,
              }))
            }
          />
        </Grid.Col>

        {/* Appointment Date Picker Field */}
        <Grid.Col span={5}>
          <AppointmentDatePickerInput
            date={String(settings?.standard_appointment_duration ?? '')}
            isRange={settings?.standard_appointment_duration === 0}
            disabled={!!postApproval}
            value={
              settings?.standard_appointment_duration === 0
                ? [
                    currentAppoinment.appointment_date_start,
                    currentAppoinment.appointment_date_end,
                  ]
                : currentAppoinment.appointment_date_start
            }
            onChange={(value) => {
              if (
                settings?.standard_appointment_duration === 0 &&
                Array.isArray(value)
              ) {
                const [start, end] = value;

                // Validate end date is in the future (or today)
                const today = new Date();
                today.setHours(0, 0, 0, 0); // normalize to start of day

                if (end && end < today) {
                  notifications.show({
                    color: 'red',
                    title: 'warning!',
                    message: 'End date must be today or a future date.',
                  });

                  return;
                }

                setCurrentAppoinment((prev) => ({
                  ...prev,
                  appointment_date_start: start,
                  appointment_date_end: end,
                }));
              } else {
                setCurrentAppoinment((prev) => ({
                  ...prev,
                  appointment_date_start: value as unknown as Date | null,
                  appointment_date_end: null,
                }));
              }
            }}
          />
        </Grid.Col>
      </Grid>

      {/* Form Fields for Future Role */}
      {Array.isArray(member.future_role) &&
        !member.future_role.length &&
        addNewAppoinment && (
          <>
            <Group>
              <Text fz="caption_l" c="dimmed">
                Future Role
              </Text>
              <Divider
                style={{
                  flex: 1,
                }}
              />
            </Group>
            <Grid>
              <Grid.Col span={4}>
                <FileButton
                  accept={
                    'application/pdf, application/msword, application/vnd.openxmlformats-officedocument.wordprocessingml.document'
                  }
                  onChange={(file: File | null) =>
                    upload(file ? [file] : [], {
                      onChange(
                        f: UploadResponse | UploadResponse[] | ID[] | null,
                      ) {
                        if (!Array.isArray(f)) {
                          setNewAppoinment((prev) => ({
                            ...prev,
                            appointment_letter: f?.id ? [f.id as string] : null,
                            fileName: f?.title || null,
                          }));
                        }
                      },
                    })
                  }
                >
                  {(props) => (
                    <Button
                      variant="outline"
                      size="sm"
                      fw={500}
                      c={newAppoinment?.appointment_letter ? 'blue.8' : ''}
                      bg={newAppoinment?.appointment_letter ? 'blue.2' : ''}
                      fullWidth
                      fz="caption_l"
                      leftSection={
                        newAppoinment?.appointment_letter ? (
                          <IconNotes color="blue" size={18} />
                        ) : (
                          <IconPlus size={18} />
                        )
                      }
                      style={{
                        border: '1px solid var(--mantine-color-gray-3)',
                      }}
                      {...props}
                    >
                      {newAppoinment?.fileName
                        ? newAppoinment?.fileName
                        : 'Appointment Letter'}
                    </Button>
                  )}
                </FileButton>
              </Grid.Col>
              <Grid.Col span={3}>
                <Select
                  size="sm"
                  allowDeselect={false}
                  value={newAppoinment.role ? newAppoinment?.role : member.role}
                  data={ROLES}
                  onChange={(value) =>
                    setNewAppoinment((prev) => ({
                      ...prev,
                      role: value,
                    }))
                  }
                />
              </Grid.Col>
              <Grid.Col span={5}>
                <DatePickerInput
                  allowSingleDateInRange
                  id="appointment-date"
                  type="range"
                  size="sm"
                  valueFormat="DD MMM, YYYY"
                  rightSection={null}
                  placeholder="Appointment Date"
                  leftSection={<IconCalendar size={18} />}
                  fz="xs"
                  classNames={{
                    input: 'text-ellipsis overflow-hidden line-clamp-1',
                  }}
                  minDate={
                    currentAppoinment?.appointment_date_end
                      ? dayjs(currentAppoinment.appointment_date_end)
                          .add(1, 'day')
                          .toDate()
                      : dayjs().toDate()
                  }
                  value={[
                    newAppoinment.appointment_date_start,
                    newAppoinment.appointment_date_end,
                  ]}
                  onChange={(value) => {
                    setNewAppoinment((prev) => ({
                      ...prev,
                      appointment_date_start: value[0],
                      appointment_date_end: value[1],
                    }));
                  }}
                />
              </Grid.Col>
            </Grid>
          </>
        )}
      {Array.isArray(member?.future_role) && member.future_role?.length > 0 && (
        <>
          <Group>
            <Text fz="caption_l" c="dimmed">
              Future Roles
            </Text>
            <Divider
              style={{
                flex: 1,
              }}
            />
          </Group>
          {member?.future_role?.map((future, index) => (
            <Box key={index}>
              <Group
                key={index}
                w="fit-content"
                style={{
                  borderRadius: theme.radius.lg,
                  border: '1px solid transparent',
                  borderColor: theme.colors.gray[2],
                }}
                p={rem(4)}
                gap={rem(4)}
                justify={'space-between'}
              >
                <Group>
                  <Text fz="caption_l">
                    {getRoleDisplayLabel(future?.role)}
                  </Text>
                  <Button
                    fz="caption_l"
                    size="compact-sm"
                    variant="subtle"
                    bg="blue.1"
                    c="blue.10"
                    radius={theme.radius.xxl}
                    fw={500}
                    leftSection={<IconCalendar size="18" />}
                  >
                    {dayjs(future?.appointment_date_start).format('YYYY/MM/DD')}{' '}
                    - {dayjs(future?.appointment_date_end).format('YYYY/MM/DD')}
                  </Button>

                  {!future?.appointment_letter ? (
                    <Button
                      fz="caption_l"
                      size="compact-sm"
                      variant="subtle"
                      bg="red.1"
                      radius={theme.radius.xxl}
                      fw={500}
                      c="red.10"
                      leftSection={<IconAlertTriangleFilled size="18" />}
                    >
                      No Appointment Letter
                    </Button>
                  ) : (
                    <Button
                      fz="caption_l"
                      size="compact-sm"
                      variant="subtle"
                      bg="blue.1"
                      c="blue.10"
                      radius={theme.radius.xxl}
                      fw={500}
                      leftSection={<IconFileText size="18" />}
                    >
                      {future?.appointment_letter?.title.slice(0, 20)}
                    </Button>
                  )}
                </Group>

                <ActionIcon
                  variant="light"
                  onClick={() => {
                    deleteFutureRole.mutate({ id: future.id });
                  }}
                >
                  <IconTrash size={'16px'} />
                </ActionIcon>
              </Group>
            </Box>
          ))}
        </>
      )}
      {!!postApproval &&
        Array.isArray(member?.previous_role) &&
        member?.previous_role.length > 0 && (
          <>
            <Group>
              <Text fz="caption_l" c="dimmed">
                Past Roles
              </Text>
              <Divider
                style={{
                  flex: 1,
                }}
              />
            </Group>
            {member?.previous_role?.map((prev, index) => (
              <Box key={index}>
                <Group
                  w="fit-content"
                  style={{
                    borderRadius: theme.radius.lg,
                    border: '1px solid transparent',
                    borderColor: theme.colors.gray[2],
                  }}
                  p={rem(4)}
                  gap={rem(4)}
                >
                  <Text fz="caption_l">{getRoleDisplayLabel(prev?.role)}</Text>
                  <Button
                    fz="caption_l"
                    size="compact-sm"
                    variant="subtle"
                    bg="blue.1"
                    c="blue.10"
                    radius={theme.radius.xxl}
                    fw={500}
                    leftSection={<IconCalendar size="18" />}
                  >
                    {dayjs(prev?.appointment_date_start).format('YYYY/MM/DD')} -{' '}
                    {dayjs(prev?.appointment_date_end).format('YYYY/MM/DD')}
                  </Button>

                  {!prev?.appointment_letter ? (
                    <Button
                      fz="caption_l"
                      size="compact-sm"
                      variant="subtle"
                      bg="red.1"
                      radius={theme.radius.xxl}
                      fw={500}
                      c="red.10"
                      leftSection={<IconAlertTriangleFilled size="18" />}
                    >
                      No Appointment Letter
                    </Button>
                  ) : (
                    <Button
                      fz="caption_l"
                      size="compact-sm"
                      variant="subtle"
                      bg="blue.1"
                      c="blue.10"
                      radius={theme.radius.xxl}
                      fw={500}
                      leftSection={<IconFileText size="18" />}
                    >
                      {prev?.appointment_letter?.title.slice(0, 20)}
                    </Button>
                  )}
                </Group>
              </Box>
            ))}
          </>
        )}

      <Group justify={postApproval ? 'space-between' : 'flex-end'}>
        {postApproval && (
          <Tooltip
            label="User already has a scheduled role."
            disabled={!member.future_role.length}
          >
            <Button
              variant="light"
              disabled={member.future_role.length > 0 || addNewAppoinment}
              onClick={() => setAddNewAppoinment(true)}
              fw={500}
            >
              Add New appointment letter
            </Button>
          </Tooltip>
        )}
        {postApproval ? (
          <Tooltip
            label="User already has a scheduled role."
            disabled={!member.future_role.length}
          >
            <Button
              onClick={() => handleSubmit()}
              disabled={
                (postApproval && !addNewAppoinment) ||
                addMember.isPending ||
                updateMember.isPending
              }
            >
              {updateMember.isPending ? 'Updating...' : 'Update'}
            </Button>
          </Tooltip>
        ) : (
          <Button
            onClick={() => handleSubmit()}
            disabled={
              (postApproval && !addNewAppoinment) ||
              addMember.isPending ||
              updateMember.isPending
            }
          >
            {addMember.isPending ? 'Saving...' : 'Save'}
          </Button>
        )}
      </Group>
    </Stack>
  );
};

export default MembershipModal;
