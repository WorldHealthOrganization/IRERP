import {
  Avatar,
  Badge,
  Box,
  Button,
  Divider,
  Grid,
  Group,
  Paper,
  Stack,
  Text,
  ThemeIcon,
  Tooltip,
} from '@mantine/core';
import { IconCircleCheckFilled, IconUserOff, IconX } from '@tabler/icons-react';
import COITag from '@pages/auth/protocolReview/components/conflictOfInterest/COITag';
import { MeetingGuests } from '../meeting.interface';
import { formatParticipantRole } from '../utils/participantRole';

// ─── No-guest empty state ────────────────────────────────────────────────────

function NoGuestsEmptyState({ type }: { type?: 'visit' | 'meeting' }) {
  const label =
    type === 'visit'
      ? 'No visitors have been added.'
      : 'No guests have been invited yet.';
  const hint =
    type === 'visit'
      ? 'Visitors will appear here once they are added to this monitoring visit.'
      : 'Invited participants will appear here once they are added to the meeting.';

  return (
    <Stack align="center" gap="xs" py="xl">
      <ThemeIcon
        size={56}
        radius="xl"
        variant="light"
        color="gray"
        style={{
          background: 'var(--mantine-color-gray-1)',
          border: '1.5px dashed var(--mantine-color-gray-4)',
        }}
      >
        <IconUserOff
          size={28}
          stroke={1.5}
          color="var(--mantine-color-gray-5)"
        />
      </ThemeIcon>

      <Stack gap={4} align="center">
        <Text fz="sm" fw={600} c="gray.7">
          {label}
        </Text>
        <Text fz="xs" c="dimmed" ta="center" maw={260}>
          {hint}
        </Text>
      </Stack>
    </Stack>
  );
}

// ─── Column widths ───────────────────────────────────────────────────────────

// Sized to the widest thing each column holds: the header label, not the data.
const CONFIRMED_W = 78;
const STATUS_W = 84;
const ACTION_W = 108;
const GUEST_MAX_W = 300;

const getBadgeColor = (active: boolean) => (active ? 'green.9' : 'red.9');
const getBadgeBgColor = (active: boolean) => (active ? 'green.2' : 'red.2');

/**
 * Status reports the current state; the action button states what a click will
 * do. Splitting them keeps the roster readable — the badge alone is no longer
 * both the label and the control.
 */
function AttendanceStatus({ isPresent }: { isPresent: boolean }) {
  return (
    <Badge
      size="sm"
      tt="none"
      w={STATUS_W}
      ta="center"
      c={getBadgeColor(isPresent)}
      bg={getBadgeBgColor(isPresent)}
      leftSection={
        isPresent ? <IconCircleCheckFilled size={13} /> : <IconX size={13} />
      }
    >
      {isPresent ? 'Present' : 'Absent'}
    </Badge>
  );
}

function AttendanceAction({
  isPresent,
  onToggle,
}: {
  isPresent: boolean;
  onToggle: (isAttending: boolean) => void;
}) {
  return (
    <Button
      size="xs"
      variant="filled"
      radius="lg"
      fw={500}
      w="100%"
      onClick={() => onToggle(!isPresent)}
    >
      {isPresent ? 'Mark absent' : 'Mark present'}
    </Button>
  );
}

function HeaderLabel({
  children,
  align = 'left',
}: {
  children: string;
  align?: 'left' | 'right';
}) {
  return (
    <Text
      fz="caption_m"
      fw={600}
      c="dimmed"
      tt="uppercase"
      ta={align}
      truncate
      style={{ letterSpacing: '0.03em' }}
    >
      {children}
    </Text>
  );
}

// ─── Main component ──────────────────────────────────────────────────────────

export default function MeetingGuestList({
  title,
  guests,
  onToggle,
  type,
}: {
  title: string;
  guests: MeetingGuests[];
  onToggle?: (guestId: number, isAttending: boolean) => void;
  type?: 'visit' | 'meeting';
}) {
  const isEditable = Boolean(onToggle);
  const showConfirmedColumn = type === 'meeting';

  return (
    <Grid.Col span={6}>
      <Text c="dimmed" mb={4}>
        {title}
      </Text>

      <Paper bg="gray.0" radius="xl" p="md">
        {guests?.length ? (
          <Stack gap={0}>
            {/* Header row */}
            <Box visibleFrom="sm">
              <Group gap="xs" wrap="nowrap" mb={4}>
                <Box
                  style={{
                    flex: '1 1 auto',
                    minWidth: 0,
                    maxWidth: GUEST_MAX_W,
                  }}
                >
                  <HeaderLabel>Guest</HeaderLabel>
                </Box>
                <Group gap="xs" wrap="nowrap" ml="auto">
                  {showConfirmedColumn && (
                    <Box w={CONFIRMED_W}>
                      <HeaderLabel align="right">Confirmed</HeaderLabel>
                    </Box>
                  )}
                  <Box w={STATUS_W}>
                    <HeaderLabel>Status</HeaderLabel>
                  </Box>
                  {isEditable && (
                    <Box w={ACTION_W}>
                      <HeaderLabel align="right">Action</HeaderLabel>
                    </Box>
                  )}
                </Group>
              </Group>
            </Box>

            <Divider mb={4} />

            {/* Guest rows */}
            {guests.map((guest, index) => {
              const participantRole = formatParticipantRole(
                guest.participant_role,
              );

              return (
                <Box key={guest.id}>
                  <Group
                    gap="xs"
                    wrap="nowrap"
                    py={6}
                    style={{ borderRadius: 8 }}
                  >
                    {/* Guest identity — capped so it does not stretch the row */}
                    <Group
                      gap="xs"
                      wrap="nowrap"
                      style={{
                        flex: '1 1 auto',
                        minWidth: 0,
                        maxWidth: GUEST_MAX_W,
                      }}
                    >
                      <Avatar
                        src={guest?.image || undefined}
                        alt={guest?.name}
                        name={guest?.name}
                        size="sm"
                        radius="xl"
                        color="blue"
                      />
                      <Stack gap={2} style={{ minWidth: 0 }}>
                        <Group gap={4} wrap="nowrap">
                          <Text fz="caption_l" fw={500} truncate>
                            {guest.name}
                          </Text>
                          {!!guest.coi_protocols?.length && (
                            <Tooltip
                              label={guest.coi_protocols.join(', ')}
                              withArrow
                            >
                              <span>
                                <COITag />
                              </span>
                            </Tooltip>
                          )}
                        </Group>
                        {participantRole ? (
                          <Badge
                            size="xs"
                            tt="none"
                            variant="light"
                            color="gray"
                            radius="sm"
                            maw="100%"
                            styles={{
                              label: {
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              },
                            }}
                          >
                            {participantRole}
                          </Badge>
                        ) : (
                          <Text fz="caption_m" c="dimmed">
                            —
                          </Text>
                        )}
                      </Stack>
                    </Group>

                    <Group gap="xs" wrap="nowrap" ml="auto">
                      {/* Has confirmed (meeting only) */}
                      {showConfirmedColumn && (
                        <Box w={CONFIRMED_W}>
                          <Text
                            fz="caption_m"
                            fw={500}
                            ta="right"
                            c={getBadgeColor(guest.has_participant_confirmed)}
                          >
                            {guest.has_participant_confirmed ? 'Yes' : 'No'}
                          </Text>
                        </Box>
                      )}

                      {/* Status (read-only fact) */}
                      <Box w={STATUS_W}>
                        <AttendanceStatus isPresent={guest.is_present} />
                      </Box>

                      {/* Action (command) */}
                      {isEditable && (
                        <Box w={ACTION_W}>
                          <AttendanceAction
                            isPresent={guest.is_present}
                            onToggle={(present) =>
                              onToggle?.(guest.id, present)
                            }
                          />
                        </Box>
                      )}
                    </Group>
                  </Group>

                  {index < guests.length - 1 && (
                    <Divider my={2} variant="dashed" color="gray.2" />
                  )}
                </Box>
              );
            })}
          </Stack>
        ) : (
          <NoGuestsEmptyState type={type} />
        )}
      </Paper>
    </Grid.Col>
  );
}
