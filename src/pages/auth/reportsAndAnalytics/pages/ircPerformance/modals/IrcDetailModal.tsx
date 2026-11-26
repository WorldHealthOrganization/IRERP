import {
  ActionIcon,
  Avatar,
  Badge,
  Box,
  Center,
  Divider,
  Grid,
  Group,
  Paper,
  rem,
  ScrollArea,
  Skeleton,
  Stack,
  Text,
  ThemeIcon,
  Title,
  useMantineTheme,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { useIrcDetailReport } from '@pages/auth/reportsAndAnalytics/hooks/useIrcDetailReport';
import {
  IconClockHour3,
  IconOctagonMinus,
  IconRosetteDiscountCheck,
  IconRosetteDiscountCheckFilled,
  IconX,
} from '@tabler/icons-react';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { formatIrcName, getRoleDisplayLabel } from '@utils/irc.utils';

type IrcDetailModalProps = {
  id: ID;
};

export default function IrcDetailModal({ id }: IrcDetailModalProps) {
  const theme = useMantineTheme();
  const { data: response, isLoading } = useIrcDetailReport({ id });

  const irc = response?.data;

  const isPending = irc?.irc_status === 'pending_approval';
  const isInactive = irc?.irc_status === 'inactive';
  const isActive = irc?.irc_status === 'active';
  const isRejected = irc?.irc_status === 'rejected';

  const needsWarning = isPending || isInactive;

  const statusBadgeColor = isActive
    ? theme?.colors?.green[2]
    : isRejected
      ? theme?.colors?.red[2]
      : theme?.colors?.gray[1];

  const statusTextColor = isActive
    ? theme?.colors?.green[10]
    : isRejected
      ? theme?.colors?.red[10]
      : 'gray';

  const StatusIcon = isActive
    ? IconRosetteDiscountCheckFilled
    : isRejected
      ? IconOctagonMinus
      : IconClockHour3;

  if (isLoading) {
    return (
      <Stack gap="md">
        <Skeleton height={24} width="60%" />
        <Skeleton height={16} width="40%" />
        <Divider />
        <Skeleton height={80} />
        <Skeleton height={80} />
      </Stack>
    );
  }

  if (!irc) return null;

  const ROLE_PRIORITY: Record<string, number> = {
    chairman: 0,
    admin: 1,
    secretary: 2,
    secretary_admin: 3,
    assistant_secretary: 4,
    member: 5,
  };

  const sortedMembers = [...irc.irc_member].sort(
    (a, b) => (ROLE_PRIORITY[a.role] ?? 6) - (ROLE_PRIORITY[b.role] ?? 6),
  );

  return (
    <Box pos="relative">
      <Box pos="sticky" top={0} bg="var(--mantine-color-body)">
        <Group justify="space-between" align="flex-start">
          <Box>
            <Title order={6}>{formatIrcName(irc.name, irc.district)}</Title>
            <Group gap="xs" mt={4}>
              <Text c="gray.9" fw={500} size="sm">
                {irc.irc_number}
              </Text>
              <Badge
                size={rem(24)}
                radius="xxl"
                px={rem(12)}
                tt="capitalize"
                fw={500}
                variant="filled"
                color={statusBadgeColor}
                leftSection={
                  <ThemeIcon variant="transparent" size={16}>
                    <StatusIcon
                      size={15}
                      color={needsWarning ? 'gray' : statusTextColor}
                    />
                  </ThemeIcon>
                }
              >
                <Text
                  size="xs"
                  c={needsWarning ? 'gray' : statusTextColor}
                  fw={500}
                  ta="center"
                >
                  {normalizeSnakeCase(irc.irc_status)}
                </Text>
              </Badge>
            </Group>
          </Box>
          <ActionIcon
            variant="light"
            size="sm"
            radius="xxl"
            onClick={() => modals.close('ircDetail')}
          >
            <ThemeIcon color="gray" bg="gray.1" variant="outline">
              <IconX size={16} />
            </ThemeIcon>
          </ActionIcon>
        </Group>
      </Box>

      <ScrollArea.Autosize
        mah={520}
        type="auto"
        scrollbarSize={6}
        scrollbars="y"
      >
        <Stack gap={rem(24)} pt={rem(24)}>
          <Divider />

          <Grid>
            <Grid.Col span={6}>
              <Stack gap={0}>
                <Text fw={500} size="sm">
                  Registration Date
                </Text>
                <Text c="gray.9" fw={500} size="sm">
                  {irc.registration_date || '—'}
                </Text>
              </Stack>
            </Grid.Col>
            <Grid.Col span={6}>
              <Stack gap={0}>
                <Text fw={500} size="sm">
                  Submission Date
                </Text>
                <Text c="gray.9" fw={500} size="sm">
                  {irc.submission_date || '—'}
                </Text>
              </Stack>
            </Grid.Col>
            <Grid.Col span={6}>
              <Stack gap={0}>
                <Text fw={500} size="sm">
                  Created By
                </Text>
                <Text c="gray.9" fw={500} size="sm">
                  {irc.created_by_fullname || '—'}
                </Text>
              </Stack>
            </Grid.Col>
            <Grid.Col span={6}>
              <Stack gap={0}>
                <Text fw={500} size="sm">
                  Address
                </Text>
                <Text c="gray.9" fw={500} size="sm">
                  {irc.address
                    ? [
                        irc.address.street_address,
                        irc.address.city,
                        irc.address.state,
                        irc.address.country,
                      ]
                        .filter(Boolean)
                        .join(', ') || '-'
                    : '-'}
                </Text>
              </Stack>
            </Grid.Col>
          </Grid>

          <Divider />

          <Box>
            <Text fw={500} size="sm" mb="md">
              Members ({irc.irc_member?.length || 0})
            </Text>

            {!irc.irc_member || irc.irc_member.length === 0 ? (
              <Center py="xl">
                <Text c="gray.9" fw={500} size="sm">
                  No members found
                </Text>
              </Center>
            ) : (
              <Stack gap="sm">
                {sortedMembers.map((member) => {
                  const profile = member.profile;
                  const fullname = profile?.fullname || 'Unknown';
                  const initials = fullname
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .toUpperCase()
                    .slice(0, 2);

                  return (
                    <Paper key={member.id} withBorder p="sm" radius="md">
                      <Group gap="md" align="flex-start">
                        <Avatar
                          src={profile?.image || undefined}
                          color="initials"
                          radius="xl"
                          size="md"
                        >
                          {initials}
                        </Avatar>

                        <Box style={{ flex: 1 }}>
                          <Group gap="xs" mb={2}>
                            <Text fw={500} size="sm">
                              {fullname}
                            </Text>
                            <Badge
                              size={rem(24)}
                              radius="xxl"
                              px={rem(10)}
                              tt="capitalize"
                              fw={500}
                              variant="filled"
                              color={theme?.colors?.purple[1]}
                            >
                              <Text
                                size="xs"
                                c={theme?.colors?.purple[10]}
                                fw={500}
                                ta="center"
                              >
                                {getRoleDisplayLabel(member.role)}
                              </Text>
                            </Badge>
                            <Badge
                              size={rem(24)}
                              radius="xxl"
                              px={rem(10)}
                              tt="capitalize"
                              fw={500}
                              variant="filled"
                              color={
                                member.status === 'active'
                                  ? theme?.colors?.green[2]
                                  : theme?.colors?.gray[1]
                              }
                              leftSection={
                                <ThemeIcon variant="transparent" size={14}>
                                  {member.status === 'active' ? (
                                    <IconRosetteDiscountCheck
                                      size={13}
                                      color={theme?.colors?.green[10]}
                                    />
                                  ) : (
                                    <IconClockHour3 size={13} color="gray" />
                                  )}
                                </ThemeIcon>
                              }
                            >
                              <Text
                                size="xs"
                                c={
                                  member.status === 'active'
                                    ? theme?.colors?.green[10]
                                    : 'gray'
                                }
                                fw={500}
                                ta="center"
                              >
                                {normalizeSnakeCase(member.status)}
                              </Text>
                            </Badge>
                          </Group>

                          <Group gap="xs">
                            {profile?.phone_number && (
                              <Text c="gray.9" fw={500} size="xs">
                                {profile.phone_number}
                              </Text>
                            )}
                            {profile?.gender && (
                              <>
                                <Text c="gray.9" fw={500} size="xs">
                                  ·
                                </Text>
                                <Text
                                  c="gray.9"
                                  fw={500}
                                  size="xs"
                                  className="capitalize"
                                >
                                  {profile.gender}
                                </Text>
                              </>
                            )}
                          </Group>

                          {(member.appointment_duration ||
                            member.duration_remaining) && (
                            <Group gap="lg" mt={4}>
                              {member.appointment_duration && (
                                <Text c="gray.9" fw={500} size="xs">
                                  Appointment:{' '}
                                  <Text component="span" fw={500}>
                                    {member.appointment_duration}
                                  </Text>
                                </Text>
                              )}
                              {member.duration_remaining && (
                                <Text c="gray.9" fw={500} size="xs">
                                  Remaining:{' '}
                                  <Text component="span" fw={500}>
                                    {member.duration_remaining}
                                  </Text>
                                </Text>
                              )}
                            </Group>
                          )}
                        </Box>
                      </Group>
                    </Paper>
                  );
                })}
              </Stack>
            )}
          </Box>
        </Stack>
      </ScrollArea.Autosize>
    </Box>
  );
}
