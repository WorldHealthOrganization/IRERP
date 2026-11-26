import {
  Anchor,
  Avatar,
  Badge,
  Button,
  Group,
  Stack,
  Text,
  UnstyledButton,
  useMantineTheme,
  rem,
} from '@mantine/core';
import { IconArrowRight, IconExternalLink } from '@tabler/icons-react';
import { createColumnHelper } from '@tanstack/react-table';
import { ROUTEMAP } from '@/route-names';
import { useRolePermission } from '@utils/rolePermissions';
import { createRoutePath } from '@utils/route.utils';
import dayjs from 'dayjs';
import { useNavigate, useParams } from 'react-router-dom';
import ProtocolActionsMenu, {
  canManageProtocol,
  getProtocolViewPath,
} from '../../components/protocolActionsMenu';
import { MeetingDetailsResponse } from '../../meeting.interface';

const getInitials = (fullname: string) =>
  fullname
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('') || '-';

const capitalize = (value: string) =>
  value ? value.charAt(0).toUpperCase() + value.slice(1) : '-';

const getMeetingDateTime = (meeting_date?: string, meeting_time?: string) => {
  if (!meeting_date || !meeting_time) return null;
  const parsed = dayjs(`${meeting_date}T${meeting_time}`);
  return parsed.isValid() ? parsed : null;
};

export default function useMeetingsTableColumns() {
  const meetingsColumnHelper = createColumnHelper<MeetingDetailsResponse>();
  const theme = useMantineTheme();
  const dateFormat = import.meta.env.VITE_DATE_FORMAT;
  const navigate = useNavigate();
  const { ircId } = useParams<{ ircId: string }>();
  const { role } = useRolePermission({ ircId });
  const canManageMeetings = ['secretary', 'secretary_admin'].includes(role);

  const statusColors: Record<string, { fg: string; bg: string }> = {
    completed: { fg: theme.colors.green[9], bg: theme.colors.green[1] },
    scheduled: { fg: theme.colors.purple[9], bg: theme.colors.purple[1] },
    draft: { fg: theme.colors.orange[9], bg: theme.colors.orange[1] },
    cancelled: { fg: theme.colors.gray[9], bg: theme.colors.gray[1] },
  };

  return [
    meetingsColumnHelper.accessor('meeting_number', {
      header: 'Meeting',
      enableSorting: true,
      cell: ({ row }) => {
        const { id, meeting_number, title } = row.original;
        const viewPath = getProtocolViewPath('meeting', ircId, id);

        return (
          <Group gap={rem(8)} wrap="nowrap" maw={rem(320)}>
            <Badge
              tt="none"
              fw={500}
              fz="caption_m"
              variant="light"
              c="gray.9"
              bg="gray.1"
              maw="fit-content"
              style={{ flexShrink: 0, whiteSpace: 'nowrap' }}
            >
              {meeting_number || 'Unnumbered'}
            </Badge>
            <UnstyledButton
              data-testid="meeting-title"
              onClick={() => navigate(viewPath)}
              style={{ flex: 1, minWidth: 0, textAlign: 'left' }}
            >
              <Text
                fz="caption_l"
                fw={500}
                c="black"
                lineClamp={1}
                title={title || undefined}
                className="hover:underline"
              >
                {title || '-'}
              </Text>
            </UnstyledButton>
          </Group>
        );
      },
    }),

    meetingsColumnHelper.accessor('meeting_date', {
      header: 'Date & Time',
      cell: ({ row }) => {
        const parsedDate = getMeetingDateTime(
          row.original?.meeting_date,
          row.original?.meeting_time,
        );

        if (!parsedDate) {
          return (
            <Text fz="caption_l" c="dimmed">
              -
            </Text>
          );
        }

        return (
          <Stack gap={0}>
            <Text fz="caption_l" fw={500} c="black">
              {parsedDate.format(dateFormat)}
            </Text>
            <Text fz="caption_l" c="dimmed">
              {parsedDate.format('hh:mm A')}
            </Text>
          </Stack>
        );
      },
    }),

    meetingsColumnHelper.accessor('location', {
      header: 'Location',
      cell: ({ row }) => {
        const { location, location_link: locationLink } = row.original;
        const formattedLink =
          locationLink &&
          !locationLink.startsWith('http://') &&
          !locationLink.startsWith('https://')
            ? `https://${locationLink}`
            : locationLink;

        if (!location && !locationLink) {
          return (
            <Text fz="caption_l" c="dimmed">
              -
            </Text>
          );
        }

        return (
          <Stack gap={rem(2)} maw={rem(220)}>
            <Text fz="caption_l" c="black" lineClamp={2} title={location || ''}>
              {location || '-'}
            </Text>
            {formattedLink && (
              <Anchor
                href={formattedLink}
                target="_blank"
                rel="noopener noreferrer"
                underline="hover"
                fz="caption_l"
                fw={500}
                style={{
                  display: 'block',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                <Group gap={rem(4)} wrap="nowrap">
                  <IconExternalLink size={12} style={{ flexShrink: 0 }} />
                  <span>{locationLink}</span>
                </Group>
              </Anchor>
            )}
          </Stack>
        );
      },
    }),

    meetingsColumnHelper.accessor('created_by.fullname', {
      header: 'Scheduled By',
      cell: ({ row }) => {
        const fullname = row.original?.created_by?.fullname;
        if (!fullname) {
          return (
            <Text fz="caption_l" c="dimmed">
              -
            </Text>
          );
        }
        return (
          <Group gap={rem(8)} wrap="nowrap" maw={rem(180)}>
            <Avatar
              size="sm"
              radius="xl"
              variant="light"
              color="gray"
              name={getInitials(fullname)}
            />
            <Text fz="caption_l" c="black" lineClamp={1} title={fullname}>
              {fullname}
            </Text>
          </Group>
        );
      },
    }),

    meetingsColumnHelper.accessor('status', {
      header: 'Status',
      cell: ({ row }) => {
        const status = row.original.status;
        const colors = statusColors[status] ?? statusColors.cancelled;

        // A scheduled meeting changed after it was confirmed: flag it until confirmed
        const hasPendingChanges =
          status === 'scheduled' && !!row.original.has_unconfirmed_changes;

        return (
          <Stack gap={4} align="flex-start">
            <Badge tt="none" c={colors.fg} bg={colors.bg}>
              {capitalize(status)}
            </Badge>
            {hasPendingChanges && (
              <>
                <Badge tt="none" color="orange" variant="light">
                  Changes pending
                </Badge>
                <Anchor
                  fz="xs"
                  onClick={() =>
                    navigate(
                      createRoutePath(
                        {
                          id: String(row.original.irc?.id),
                          meetingId: String(row.original.id),
                        },
                        ROUTEMAP.AUTH_MEETING_AGENDA,
                      ),
                    )
                  }
                >
                  Review changes
                </Anchor>
              </>
            )}
          </Stack>
        );
      },
    }),

    meetingsColumnHelper.display({
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => {
        const { id, status, title } = row.original;

        if (canManageProtocol(status, canManageMeetings)) {
          return (
            <ProtocolActionsMenu
              id={String(id)}
              protocolType="meeting"
              status={status}
              referenceName={title}
              canManage={canManageMeetings}
            />
          );
        }

        return (
          <Button
            data-testid="meeting-view"
            variant="subtle"
            c="dimmed"
            fw={500}
            fz="caption_l"
            bg="none"
            px={rem(4)}
            rightSection={<IconArrowRight size={16} />}
            onClick={() => navigate(getProtocolViewPath('meeting', ircId, id))}
          >
            View
          </Button>
        );
      },
    }),
  ];
}
