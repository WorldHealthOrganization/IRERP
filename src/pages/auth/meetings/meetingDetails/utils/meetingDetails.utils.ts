import { EVENT_TYPE_OPTIONS } from '@/constants/protocols';
import { formatDate, formatTime, isValidDate } from '@utils/date.utils';
import {
  IconBuilding,
  IconDeviceDesktop,
  IconMapPin,
} from '@tabler/icons-react';
import { MeetingGuests } from '../../meeting.interface';

export const DEFAULT_MEETING_TITLE = 'Full Board Review Meeting';

export type TMeetingDateParts = {
  date: string;
  time: string;
  isValid: boolean;
};

export function getMeetingDateParts({
  meeting_date,
  meeting_time,
}: {
  meeting_date?: string | null;
  meeting_time?: string | null;
}): TMeetingDateParts {
  const startsAt =
    meeting_date && meeting_time
      ? `${meeting_date}T${meeting_time}`
      : meeting_date;

  if (!isValidDate(startsAt)) {
    return {
      date: meeting_date ?? '',
      time: meeting_time ?? '',
      isValid: false,
    };
  }

  return {
    date: formatDate(startsAt),
    time: formatTime(startsAt),
    isValid: true,
  };
}

export type TEventTypeMeta = {
  label: string;
  color: string;
  icon: typeof IconMapPin;
};

export function getEventTypeMeta(eventType?: string | null): TEventTypeMeta {
  const match = EVENT_TYPE_OPTIONS.find((option) => option.value === eventType);

  if (!match) {
    return { label: 'Not specified', color: 'gray', icon: IconMapPin };
  }

  if (eventType === 'virtual') {
    return { label: match.label, color: 'indigo', icon: IconDeviceDesktop };
  }

  if (eventType === 'hybrid') {
    return { label: match.label, color: 'violet', icon: IconDeviceDesktop };
  }

  return { label: match.label, color: 'teal', icon: IconBuilding };
}

export function partitionGuestsByType(guests: MeetingGuests[] = []) {
  return {
    internal: guests.filter((guest) => !guest.is_external),
    external: guests.filter((guest) => guest.is_external),
  };
}
