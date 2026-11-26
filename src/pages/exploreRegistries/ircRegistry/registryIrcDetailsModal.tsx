import { formatInstitutionName } from '@utils/irc.utils';
import { IResponse } from '@/interface/api.interface';
import { IRC } from '@/interface/irc.interface';
import Translation from '@components/Translation';
import { usePlatformSettings } from '@hooks/useAppSettings';
import useFetch from '@hooks/useFetch';
import {
  ActionIcon,
  Avatar,
  Button,
  Grid,
  Group,
  rem,
  Stack,
  Text,
  Title,
  useMantineTheme,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { IconX } from '@tabler/icons-react';
import dayjs from 'dayjs';
import RegistryIrcDetailsModalSkeleton from './components/registryIrcDetailsModalSkeleton';
import { formatIrcName } from '@utils/irc.utils';

export default function RegistryIrcDetailsModal({ ircId }: { ircId: ID }) {
  const theme = useMantineTheme();
  const { settings } = usePlatformSettings();
  const ircDetails = useFetch<'get', IResponse<IRC>>(
    `/irc/${ircId}/public/`,
    'get',
    {
      enabled: !!ircId,
    },
  );
  const irc = ircDetails?.data?.data;
  const email = irc?.contact_person?.email
    ? irc?.contact_person?.email
    : irc?.director?.email;
  if (ircDetails?.isFetching) return <RegistryIrcDetailsModalSkeleton />;
  return (
    // <ScrollAreaAutosize mah={600} scrollbars="y">
    <>
      <Group justify="space-between" pb={rem(10)}>
        <Title order={5} fw={700}>
          <Translation
            tkey="ircModal.header"
            options={{
              IRC: settings?.erc_name,
            }}
          />
        </Title>

        <ActionIcon
          variant="outline"
          classNames={{ root: 'border-[var(--mantine-color-gray-4)]' }}
          c="gray.6"
          onClick={() => modals.closeAll()}
          bg="gray.0"
          radius={theme.radius.md}
          style={{
            border: 'none',
          }}
        >
          <IconX size={16} stroke={2} />
        </ActionIcon>
      </Group>
      <Stack gap={rem(3)} py={rem(10)}>
        <Title size="md">
          {' '}
          <Translation
            tkey="ircModal.title"
            options={{
              IRC: settings?.erc_name,
            }}
          />
        </Title>
        <Text c="dimmed">{formatIrcName(irc?.name, irc?.district)}</Text>
      </Stack>
      <Grid>
        <Grid.Col span={6}>
          <Stack gap={rem(3)}>
            <Title size="md">Registration Date</Title>
            <Text c="dimmed">
              {irc?.registration_date
                ? dayjs(new Date(irc?.registration_date)).format('MMM D, YYYY')
                : '-'}
            </Text>
          </Stack>
        </Grid.Col>
        <Grid.Col span={6}>
          <Stack gap={rem(3)}>
            <Title size="md">Members</Title>
            <Text c="dimmed">{irc?.irc_member?.length}</Text>
          </Stack>
        </Grid.Col>
        <Grid.Col span={4}>
          <Stack gap={rem(3)}>
            <Title size="md">Protocols Reviewed</Title>
            <Text c="dimmed">0</Text>
          </Stack>
        </Grid.Col>
      </Grid>
      <Stack gap={rem(3)} py={rem(10)}>
        <Title size="md">Institution Name</Title>
        <Text c="dimmed">
          {formatInstitutionName(
            irc?.institution?.name,
            irc?.institution?.city,
          )}
        </Text>
      </Stack>
      <Stack gap={rem(3)} py={rem(10)}>
        <Title size="md">Address</Title>
        {irc?.address && (
          <Text c="dimmed">
            {irc?.address?.city}, {irc?.address?.state}
          </Text>
        )}
      </Stack>
      <Stack gap={rem(0)} py={rem(10)}>
        <Title size="md">IRC Admins</Title>
        <Group py={rem(10)}>
          <Text size="sm" c="dimmed">
            {irc?.irc_member
              ?.filter(
                (member) =>
                  member.role === 'admin' || member.role === 'secretary_admin',
              )
              ?.map((member) => {
                const { first_name, middle_name, last_name } =
                  member.profile || {};
                return [first_name, middle_name, last_name]
                  .filter(Boolean)
                  .join(' ');
              })
              .filter(Boolean)
              .join(', ')}
          </Text>
        </Group>
      </Stack>

      <Grid>
        <Grid.Col span={6}>
          <Stack gap={rem(3)} py={rem(10)}>
            <Title size="md">Phone No.</Title>
            {irc?.address && (
              <Text c="dimmed">
                {irc?.contact_person?.phone
                  ? irc?.contact_person?.phone
                  : irc?.director?.phone
                    ? irc?.director.phone
                    : '-'}
              </Text>
            )}
          </Stack>
        </Grid.Col>
        <Grid.Col span={6}>
          <Stack gap={rem(3)} py={rem(10)}>
            <Title size="md">Email</Title>
            <Text c="dimmed" truncate title={email}>
              {email || '-'}
            </Text>
          </Stack>
        </Grid.Col>
      </Grid>

      <Stack gap={rem(3)} py={rem(10)}>
        <Title size="md">Members</Title>
        <Group py={rem(10)} gap="sm">
          {irc?.irc_member?.map((member, i) => {
            const { first_name, middle_name, last_name } = member.profile || {};
            const fullName = [first_name, middle_name, last_name]
              .filter(Boolean)
              .join(' ');
            return (
              <Button
                key={i}
                leftSection={
                  <Avatar
                    variant="filled"
                    size={rem(20)}
                    radius="xl"
                    color="#26BD6C"
                  >
                    {fullName?.charAt(0)?.toUpperCase()}
                  </Avatar>
                }
                variant="outline"
                size="xs"
                color="#B4C7F8"
              >
                <Text size="sm" c="dimmed">
                  {fullName}
                </Text>
              </Button>
            );
          })}
        </Group>
      </Stack>
    </>
    // </ScrollAreaAutosize>
  );
}
