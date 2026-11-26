import image from '@/assets/ircReview/submission-review.png';
import { IListReponse } from '@/interface/api.interface';
import { IRCMember } from '@/validations/irc.validation';
import useFetch from '@hooks/useFetch';
import { useUserQuery } from '@hooks/useUserQuery';
import {
  Badge,
  Button,
  Card,
  Group,
  Image,
  rem,
  Stack,
  Text,
  useMantineTheme,
} from '@mantine/core';
import { isNotEmptyArray } from '@utils/array.utils';
import { getRoleDisplayLabel } from '@utils/irc.utils';
import dayjs from 'dayjs';
import { Link } from 'react-router-dom';
import EditProfileHeader from '../editProfileHeader';

// const ircMemberships = [
//   {
//     organization: 'Global Health Org',
//     registrationDate: '2019-12-21',
//     status: 'Active',
//     roles: ['Chair', 'Admin'],
//     buttonText: 'Go to IRC Overview',
//   },
//   {
//     organization: 'International Health Association',
//     registrationDate: '2019-12-21',
//     status: 'Inactive',
//     roles: ['Secretary'],
//     buttonText: 'Go to IRC Overview',
//   },
// ];

export default function IrcMembershipCard() {
  const theme = useMantineTheme();
  const { data } = useUserQuery();
  const userData = useFetch<'get', IListReponse<IRCMember>>(
    'irc/members/my-ircs/',
    'get',
    {},
    `profile=${data?.data.id}`,
  );

  return (
    <>
      <EditProfileHeader />
      <Stack gap={rem(8)}>
        {Array.isArray(userData?.data?.data?.results) &&
        isNotEmptyArray(userData?.data?.data?.results) ? (
          userData?.data?.data?.results?.map((item) => (
            <Card bg="gray.0" radius={theme.radius.xl}>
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
              <Button
                variant="outline"
                bg="white"
                w="fit-content"
                fz="caption_l"
                fw={500}
                radius={theme.radius.xl}
                component={Link}
                to={`/auth/irc/${item.irc}/summary`}
                style={{
                  border: '1px solid transparent',
                  borderColor: theme.colors.gray[1],
                }}
              >
                Go to IRC Overview
              </Button>
            </Card>
          ))
        ) : (
          <Card
            radius={theme.radius.xl}
            bg="blue.0"
            withBorder
            className="border-blue-400"
          >
            <Stack
              gap={rem(4)}
              px={rem(16)}
              py={rem(24)}
              justify="center"
              align="center"
            >
              <Image
                src={image}
                alt="No involved IRC"
                h={90}
                w={90}
                mb={rem(16)}
              />
              <Text size="body_m" fw={500} c="dark">
                You're currently not involved in any IRC.
              </Text>
              <Text size="caption_l" c="dimmed" ta="center">
                You'll see your IRCs here once you're associated with any.
              </Text>
            </Stack>
          </Card>
        )}
      </Stack>
    </>
  );
}
