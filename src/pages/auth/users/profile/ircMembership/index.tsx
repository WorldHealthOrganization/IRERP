import { IListReponse } from '@/interface/api.interface';
import { IRCMember } from '@/validations/irc.validation';
import { TUser } from '@/validations/user.validation';
import Translation from '@components/Translation';
import { usePlatformSettings } from '@hooks/useAppSettings';
import useFetch from '@hooks/useFetch';
import {
  Badge,
  Card,
  Divider,
  Group,
  rem,
  Stack,
  Text,
  Title,
  useMantineTheme,
} from '@mantine/core';
import { isNotEmptyArray } from '@utils/array.utils';
import { getRoleDisplayLabel } from '@utils/irc.utils';
import dayjs from 'dayjs';

const IrcMembership = ({ userData }: { userData: TUser }) => {
  const settings = usePlatformSettings();
  const theme = useMantineTheme();

  const userIrcMembership = useFetch<'get', IListReponse<IRCMember>>(
    'irc/members/my-ircs/',
    'get',
    {},
    `profile=${userData?.id}`,
  );

  return (
    <Stack gap={rem(8)}>
      <Title order={6}>
        <Translation
          tkey={'userProfile.sectionTitle.irc_membership'}
          options={{
            IRC: settings.settings?.erc_name || 'IRC',
          }}
        />
      </Title>
      <Divider my={4} />
      {Array.isArray(userIrcMembership.data?.data.results) &&
      isNotEmptyArray(userIrcMembership.data.data.results) ? (
        userIrcMembership?.data?.data?.results.map((item) => (
          <Card key={item.id} bg="gray.0" radius={theme.radius.xl}>
            <Stack gap={rem(6)} mb={rem(16)}>
              <Group justify="space-between">
                <Text fz="body_m" fw={500}>
                  {item.irc_name}
                </Text>
                <Group gap={rem(6)}>
                  <Badge
                    bg="white"
                    c="dimmed"
                    fz="caption_l"
                    data-testid="membership-badge"
                    tt="none"
                    fw={500}
                    radius={theme.radius.md}
                    style={{
                      border: '1px solid transparent',
                      borderColor: theme.colors.gray[1],
                    }}
                  >
                    {getRoleDisplayLabel(item.role)}
                  </Badge>
                </Group>
              </Group>

              <Text fw={500} c="dimmed" fz="caption_l">
                Registration date:{' '}
                <Text component="span" fw={400} fz="caption_l">
                  {dayjs(item.appointment_date_start).format('MMM D, YYYY')}
                </Text>
              </Text>
              <Text fw={500} c="dimmed" fz="caption_l">
                Status:{' '}
                <Text component="span" fw={400} fz="caption_l">
                  {item.status}
                </Text>
              </Text>
            </Stack>
          </Card>
        ))
      ) : (
        <Text c="dimmed" fz="caption_l">
          None
        </Text>
      )}
    </Stack>
  );
};

export default IrcMembership;
