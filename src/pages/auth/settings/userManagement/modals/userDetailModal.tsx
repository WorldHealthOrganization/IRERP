import { formatInstitutionName } from '@utils/irc.utils';
import { IListReponse, IResponse } from '@/interface/api.interface';
import { IRCMember } from '@/validations/irc.validation';
import { TUser } from '@/validations/user.validation';
import ProfileAvatar from '@components/profile/viewProfile';
import Table from '@components/Table';
import Translation from '@components/Translation';
import { usePlatformSettings } from '@hooks/useAppSettings';
import useFetch from '@hooks/useFetch';
import useTranslation from '@hooks/useTranslation';
import {
  ActionIcon,
  Badge,
  Button,
  Divider,
  Flex,
  Group,
  rem,
  Skeleton,
  Stack,
  Text,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import {
  IconRosetteDiscountCheck,
  IconRosetteDiscountCheckOff,
  IconX,
} from '@tabler/icons-react';
import { createColumnHelper } from '@tanstack/react-table';
import { prettyJoin } from '@utils/stringUtils';
import { getRoleDisplayLabel } from '@utils/irc.utils';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router-dom';
import UserManagementAction from '../components/userManagementAction';

type UserDetailModalProps = {
  id: ID;
};

const UserDetailModal = ({ id }: UserDetailModalProps) => {
  const { t } = useTranslation();
  const { settings } = usePlatformSettings();
  const navigate = useNavigate();
  const userData = useFetch<'get', IListReponse<IRCMember>>(
    'irc/members/my-ircs/',
    'get',
    {},
    `profile=${id}`,
  );
  const userDetail = useFetch<'get', IResponse<TUser>>(
    `/profiles/${id}`,
    'get',
  );

  const user = userDetail.data?.data;

  const first_name = user?.first_name;
  const middle_name = user?.middle_name;
  const last_name = user?.last_name;

  const expertise = user?.technical_expertise;
  const trainings = user?.training_certificates;
  const institution = user?.institutions;

  const colHelper = createColumnHelper<IRCMember>();

  const columns = [
    colHelper.accessor('irc', {
      id: 'name',
      header: settings?.erc_name
        ? t('userDetailModal.columns.header', {
            IRC: settings?.erc_name,
          })
        : t('userDetailModal.columns.header', { IRC: 'IRC' }),
      cell: ({ row }) => {
        return (
          <Text fz={'caption_l'} fw={500} c={'dimmed'}>
            {row.original.irc_name}
          </Text>
        );
      },
    }),
    colHelper.accessor('irc', {
      id: 'role',
      header: 'Roles',
      cell: ({ row }) => {
        return (
          <Badge
            variant="outline"
            radius="xs"
            color="gray.1"
            c={'gray.7'}
            px={rem(4)}
            fw={500}
            className="capitalize"
          >
            {getRoleDisplayLabel(row.original.role)}
          </Badge>
        );
      },
    }),
    colHelper.accessor('irc', {
      id: 'status',
      header: 'Status',
      cell: ({ row }) => {
        return (
          <Badge
            variant="outline"
            radius="xs"
            color="gray.1"
            c={'gray.7'}
            px={rem(4)}
            fw={500}
            className="capitalize"
          >
            {row.original.status}
          </Badge>
        );
      },
    }),
    colHelper.accessor('appointment_date_start', {
      id: 'my_irc',
      header: 'Registration Date',
      cell: ({ row }) => {
        return (
          <Text fz={'caption_m'} fw={500} c={'dimmed'}>
            {dayjs(row.original.appointment_date_start).format('MMM D, YYYY')}
          </Text>
        );
      },
    }),
  ];

  return (
    <>
      {userDetail.isLoading ? (
        <Skeleton height={200} data-testid="loading-skeleton" />
      ) : (
        <>
          <Stack gap={rem(24)} data-testid="user-detail-stack">
            <Flex justify={'space-between'} data-testid="header-flex">
              <Text fz={'h6'} fw={600} data-testid="user-info-text">
                User Info
              </Text>
              <ActionIcon
                variant="light"
                size={'xs'}
                radius={'lg'}
                top={'-8px'}
                onClick={() => modals.close('userDetail')}
                data-testid="close-button"
              >
                <IconX color="gray" />
              </ActionIcon>
            </Flex>
            <Flex gap={rem(16)} justify={'space-between'}>
              <ProfileAvatar
                src={user?.image && user.image}
                alt={prettyJoin(
                  first_name as string,
                  middle_name as string,
                  last_name as string,
                )}
                name={prettyJoin(
                  first_name as string,
                  middle_name as string,
                  last_name as string,
                )}
                userId={user?.id as ID}
                additionalNameElement={
                  <>
                    <Badge
                      size="md"
                      radius="md"
                      c="dimmed"
                      bg="gray.1"
                      className="capitalize"
                    >
                      {user?.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                    <Badge
                      radius="md"
                      size="md"
                      fz={'caption_m'}
                      fw={500}
                      c={'black'}
                      className="capitalize"
                      bg={user?.is_superuser ? 'red.0' : 'gray.1'}
                    >
                      {user?.is_superuser ? 'Super Admin' : 'User'}
                    </Badge>
                  </>
                }
                detailsSlot={
                  <Text fz={'caption_l'} fw={400} c={'dimmed'}>
                    {user?.email}
                  </Text>
                }
                avatarProps={{
                  color: 'initials',
                }}
                nameContainerProps={{
                  gap: 'sm',
                }}
                disabled
              />

              {userDetail.data?.data && (
                <Group data-testid="button-group">
                  <Button
                    variant="default"
                    size="xs"
                    radius="md"
                    onClick={() => {
                      navigate(
                        `/auth/user/profile?id=${userDetail.data.data.id}`,
                      );
                      modals.close('userDetail');
                    }}
                    data-testid="view-full-profile-button"
                  >
                    View Full Profile
                  </Button>
                  <UserManagementAction row={userDetail.data.data} />
                </Group>
              )}
            </Flex>

            <Divider />

            <Flex justify={'space-between'}>
              <Stack gap={0}>
                <Text fw={500} fz={'capiton_l'}>
                  Registered on:
                </Text>
                <Text c={'dimmed'} fz={'body_s'} fw={400}>
                  {dayjs(user?.date_joined).format('MMM D, YYYY')}
                </Text>
              </Stack>
              <Stack gap={0}>
                <Text fw={500} fz={'capiton_l'}>
                  Last Login:
                </Text>
                <Text c={'dimmed'} fz={'body_s'} fw={400}>
                  {user?.last_login
                    ? dayjs(user?.last_login).format('MMM D, YYYY [at] h:mm A')
                    : ''}
                </Text>
              </Stack>
              <Stack gap={0}>
                <Text fw={500} fz={'capiton_l'}>
                  Email Status
                </Text>
                {user?.is_email_verified ? (
                  <>
                    <Badge
                      leftSection={<IconRosetteDiscountCheck size={'16px'} />}
                      radius="md"
                      size="md"
                      fz={'caption_m'}
                      fw={500}
                      px={rem(8)}
                      className="capitalize"
                      bg={'green.2'}
                      c={'green.10'}
                    >
                      Verified
                    </Badge>
                  </>
                ) : (
                  <>
                    <Badge
                      leftSection={
                        <IconRosetteDiscountCheckOff size={'16px'} />
                      }
                      radius="md"
                      size="md"
                      fz={'caption_m'}
                      fw={500}
                      px={rem(8)}
                      bg={'red.2'}
                      c={'red.10'}
                      className="capitalize"
                    >
                      Unverified
                    </Badge>
                  </>
                )}
              </Stack>
            </Flex>

            {(expertise ?? []).length > 0 && (
              <Stack gap={rem(4)}>
                <Text fz={'caption_l'} fw={500}>
                  Technical Expertise
                </Text>
                <Group gap={rem(8)}>
                  {expertise?.map((item) => (
                    <Badge
                      key={item.id}
                      size="sm"
                      radius="sm"
                      c="dimmed"
                      bg="gray.1"
                      data-testid="expertise-section"
                    >
                      {item.name}
                    </Badge>
                  ))}
                </Group>
              </Stack>
            )}

            {(trainings ?? []).length > 0 && (
              <Stack gap={rem(4)} data-testid="trainings-section">
                <Text fz={'caption_l'} fw={500}>
                  Trainings
                </Text>
                <Group gap={rem(8)}>
                  {trainings?.map((item) => (
                    <Badge
                      key={item.id}
                      size="sm"
                      radius="sm"
                      c="dimmed"
                      bg="gray.1"
                    >
                      {item.label}
                    </Badge>
                  ))}
                </Group>
              </Stack>
            )}
            {(institution ?? []).length > 0 && (
              <Stack gap={rem(4)} data-testid="institutions-section">
                <Text fz={'caption_l'} fw={500}>
                  Institutions
                </Text>
                <Group gap={rem(8)}>
                  {institution?.map((item) => (
                    <Badge
                      key={item.id}
                      size="sm"
                      radius="sm"
                      c="dimmed"
                      bg="gray.1"
                    >
                      {formatInstitutionName(
                        item.institution_name,
                        item.institution_city,
                      )}
                    </Badge>
                  ))}
                </Group>
              </Stack>
            )}

            {(userData.data?.data?.results?.length ?? 0) > 0 ? (
              <>
                <Stack gap={0} data-testid="membership-table-section">
                  <Text fz={'caption_l'} fw={500}>
                    <Translation
                      tkey="userDetailModal.membership"
                      options={{
                        IRC: settings?.erc_name,
                      }}
                    />
                  </Text>
                  <Table<IRCMember>
                    data={userData?.data?.data?.results || []}
                    columns={columns}
                  />
                </Stack>
              </>
            ) : (
              <Text fz={'caption_l'} fw={500} data-testid="no-membership-text">
                <Translation
                  tkey="userDetailModal.noMembership"
                  options={{
                    IRC: settings?.erc_name,
                  }}
                />
              </Text>
            )}
          </Stack>
        </>
      )}
    </>
  );
};

export default UserDetailModal;
