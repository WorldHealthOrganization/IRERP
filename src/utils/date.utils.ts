import { formatDistanceToNow } from 'date-fns';
import dayjs from 'dayjs';

export const DATE_FORMAT = import.meta.env.VITE_DATE_FORMAT || 'MMM D, YYYY';
export const API_DATE_FORMAT = 'YYYY-MM-DD';
export const API_DATE_TIME_FORMAT = 'YYYY-MM-DDTHH:mm:ssZ';
export const TIME_FORMAT = 'hh:mm A';
export const DATE_TIME_FORMAT = 'MMM D, YYYY, hh:mm A';

export function formatDate(
  date?: string | Date | null,
  format: string = DATE_FORMAT,
): string {
  if (!isValidDate(date)) return '';
  return dayjs(date).format(format);
}

export function formatDateToApi(date?: string | Date | null): string | null {
  if (!isValidDate(date)) return null;
  return dayjs(date).format(API_DATE_FORMAT);
}

export function formatDateTimeToApi(
  date?: string | Date | null,
): string | null {
  if (!isValidDate(date)) return null;
  return dayjs(date).format(API_DATE_TIME_FORMAT);
}

export function formatDateTime(
  date?: string | Date | null,
  format: string = DATE_TIME_FORMAT,
): string {
  return formatDate(date, format);
}

export function formatTime(
  date?: string | Date | null,
  format: string = TIME_FORMAT,
): string {
  return formatDate(date, format);
}

export function isValidDate(date?: string | Date | null): boolean {
  return !!date && dayjs(date).isValid();
}

export function parseDate(date?: string | Date | null): Date | null {
  if (!isValidDate(date)) return null;
  return dayjs(date).toDate();
}

export function isToday(date?: string | Date | null): boolean {
  return isValidDate(date) && dayjs(date).isSame(dayjs(), 'day');
}

export function isPastDate(date?: string | Date | null): boolean {
  return isValidDate(date) && dayjs(date).isBefore(dayjs(), 'day');
}

export function isBeforeDate(
  date?: string | Date | null,
  other?: string | Date | null,
): boolean {
  return isValidDate(date) && isValidDate(other) && dayjs(date).isBefore(other);
}

export function compareDates(
  date?: string | Date | null,
  other?: string | Date | null,
): number {
  return dayjs(date).diff(dayjs(other));
}

export function formatRelativeDate(date?: string | Date | null): string {
  if (!isValidDate(date)) return '';
  return formatDistanceToNow(dayjs(date).toDate(), { addSuffix: true });
}
