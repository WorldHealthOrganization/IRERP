import { IListReponse, IResponse } from '@/interface/api.interface';
import { IRC } from '@/interface/irc.interface';
import {
  INotificationCategory,
  INotificationFilters,
} from '@/interface/notification.interface';
import ClearFilterButton from '@components/ClearFilterButton';
import FormElements from '@components/Form/Elements';
import { SearchInput } from '@components/SearchInput';
import useFetch from '@hooks/useFetch';
import useFilter from '@hooks/useFilter';
import useMyIrcs from '@hooks/useMyIrcs';
import { Flex, Stack } from '@mantine/core';
import { DatePickerInput } from '@mantine/dates';
import { IconCalendar } from '@tabler/icons-react';
import { hasActiveFilters } from '@utils/activeFilters';
import { formatDateToApi, parseDate } from '@utils/date.utils';
import { useRolePermission } from '@utils/rolePermissions';
import { useMemo } from 'react';
import {
  NOTIFICATION_CATEGORIES_URL,
  READ_STATUS_OPTIONS,
} from '../notifications.constants';
import { formatIrcName } from '@utils/irc.utils';

export default function NotificationFilters() {
  const { filters, setFilters, resetFilters } =
    useFilter<INotificationFilters>();
  const { isSuperAdmin } = useRolePermission();
  const myIrcs = useMyIrcs();

  // Only the categories this user has notifications in
  const categories = useFetch<'get', IResponse<INotificationCategory[]>>(
    NOTIFICATION_CATEGORIES_URL,
    'get',
  );
  const categoryOptions = useMemo(
    () =>
      (categories.data?.data ?? []).map((category) => ({
        value: category.value,
        label: category.unread_count
          ? `${category.label} (${category.unread_count} unread)`
          : category.label,
      })),
    [categories.data?.data],
  );

  const ircs = useFetch<'get', IListReponse<IRC>>(
    '/irc',
    'get',
    { enabled: isSuperAdmin },
    'limit=all&status=active',
  );
  const ircOptions = useMemo(() => {
    if (isSuperAdmin) {
      return (
        ircs.data?.data?.results?.map((irc) => ({
          value: String(irc.id),
          label: formatIrcName(irc.name, irc.district),
        })) ?? []
      );
    }
    return (
      myIrcs.data?.data?.results?.map((membership) => ({
        value: String(membership?.irc?.id),
        label: formatIrcName(membership?.irc?.name, membership?.irc?.district),
      })) ?? []
    );
  }, [isSuperAdmin, ircs.data?.data?.results, myIrcs.data?.data?.results]);

  return (
    <Stack gap="xs" data-testid="notification-filters">
      <SearchInput
        w={{ base: '100%', sm: '48%' }}
        size="xs"
        placeholder="Search notifications"
        initialValue={filters?.search ?? ''}
        value={filters?.search ?? ''}
        onChange={(value: string) => {
          if (value !== (filters?.search ?? '')) setFilters({ search: value });
        }}
      />
      <Flex gap="xs" wrap="wrap" align="center">
        <FormElements
          type="select"
          value={filters?.category}
          placeholder="Category"
          data={categoryOptions}
          size="xs"
          clearable
          loading={categories.isLoading}
          data-testid="category-filter"
          onChange={(value: string) =>
            // A type tab from another category would match nothing, so reset it
            setFilters({ category: value, notification_type: '' })
          }
        />
        <FormElements
          type="select"
          value={filters?.is_read}
          placeholder="Status"
          data={READ_STATUS_OPTIONS}
          size="xs"
          clearable
          data-testid="status-filter"
          onChange={(value: string) => setFilters({ is_read: value })}
        />
        {(isSuperAdmin || ircOptions.length > 1) && (
          <FormElements
            type="select"
            value={filters?.irc}
            placeholder="IRC"
            data={ircOptions}
            size="xs"
            searchable
            clearable
            loading={ircs.isLoading}
            onChange={(value: string) => setFilters({ irc: value })}
          />
        )}
        <DatePickerInput
          type="range"
          allowSingleDateInRange
          size="xs"
          w={{ base: '100%', sm: 240 }}
          valueFormat="DD MMM, YYYY"
          placeholder="Date Range"
          aria-label="Date Range"
          clearable
          maxDate={new Date()}
          leftSection={<IconCalendar size={16} />}
          data-testid="date-range-filter"
          value={[parseDate(filters?.date_from), parseDate(filters?.date_to)]}
          onChange={([from, to]) => {
            // Wait for the second date unless the range is cleared
            if (from && !to) return;
            setFilters({
              date_from: formatDateToApi(from) ?? '',
              date_to: formatDateToApi(to) ?? '',
            });
          }}
        />
        {hasActiveFilters(filters) && (
          <ClearFilterButton size="xs" onClick={resetFilters} />
        )}
      </Flex>
    </Stack>
  );
}
