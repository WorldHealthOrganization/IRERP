import { Badge, Box, Button, Group, Stack, Text, Title } from '@mantine/core';
import {
  IconArrowLeft,
  IconCalendar,
  IconClock,
  IconHash,
  IconMapPin,
  IconUser,
} from '@tabler/icons-react';
import { ReactNode } from 'react';
import { MeetingDetailsResponse } from '../../meeting.interface';
import { MeetingStatus } from '../../types/meetingStatusTypes';
import {
  getBadgeBgColorStatus,
  getBadgeColorStatus,
} from '../../utils/badgeStatusColor';
import {
  DEFAULT_MEETING_TITLE,
  getEventTypeMeta,
  getMeetingDateParts,
} from '../utils/meetingDetails.utils';

type TMeetingDetailsHeaderProps = {
  meeting: MeetingDetailsResponse;
  isEditable: boolean;
  onBack: () => void;
  onEdit: () => void;
};

function MetaItem({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  if (!value) return null;

  return (
    <Group gap={6} wrap="nowrap">
      <Box c="dimmed" style={{ display: 'flex' }}>
        {icon}
      </Box>
      <Text fz="caption_l" c="dimmed">
        <Text span fw={600} c="gray.7">
          {label}
        </Text>
        {` ${value}`}
      </Text>
    </Group>
  );
}

export default function MeetingDetailsHeader({
  meeting,
  isEditable,
  onBack,
  onEdit,
}: TMeetingDetailsHeaderProps) {
  const status = meeting.status as MeetingStatus;
  const { date, time } = getMeetingDateParts(meeting);
  const eventType = getEventTypeMeta(meeting.event_type);
  const EventTypeIcon = eventType.icon;

  return (
    <Stack gap="sm">
      <Group justify="space-between" align="flex-start" wrap="wrap" gap="md">
        <Stack gap={6} style={{ flex: '1 1 320px', minWidth: 0 }}>
          <Group gap="sm" align="center" wrap="wrap">
            <Title order={6}>{meeting.title || DEFAULT_MEETING_TITLE}</Title>
            <Badge
              tt="capitalize"
              c={getBadgeColorStatus(status)}
              bg={getBadgeBgColorStatus(status)}
            >
              {meeting.status || 'unknown'}
            </Badge>
            <Badge
              tt="none"
              variant="light"
              color={eventType.color}
              leftSection={<EventTypeIcon size={12} />}
            >
              {eventType.label}
            </Badge>
          </Group>

          <Group gap="md">
            <MetaItem
              icon={<IconHash size={14} />}
              label="Meeting"
              value={meeting.meeting_number}
            />
            <MetaItem
              icon={<IconCalendar size={14} />}
              label="Date"
              value={date}
            />
            <MetaItem
              icon={<IconClock size={14} />}
              label="Time"
              value={time}
            />
            <MetaItem
              icon={<IconMapPin size={14} />}
              label="Location"
              value={meeting.location}
            />
            <MetaItem
              icon={<IconUser size={14} />}
              label="Scheduled by"
              value={meeting.created_by?.fullname}
            />
          </Group>
        </Stack>

        <Group gap="xs" wrap="nowrap">
          <Button
            variant="outline"
            size="sm"
            leftSection={<IconArrowLeft size={16} />}
            onClick={onBack}
          >
            Back
          </Button>
          {isEditable && (
            <Button size="sm" onClick={onEdit}>
              Edit Details
            </Button>
          )}
        </Group>
      </Group>
    </Stack>
  );
}
