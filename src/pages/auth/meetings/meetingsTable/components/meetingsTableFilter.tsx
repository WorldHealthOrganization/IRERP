import { EVENT_TYPE_OPTIONS } from '@/constants/protocols';
import ClearFilterButton from '@components/ClearFilterButton';
import MultiSelectWithCheckbox from '@components/MultiSelectWithCheckbox';
import useFilter from '@hooks/useFilter';
import { Group } from '@mantine/core';
import { DatePickerInput } from '@mantine/dates';
import { IconCalendar, IconFilter } from '@tabler/icons-react';
import { hasActiveFilters } from '@utils/activeFilters';
import dayjs from 'dayjs';

export default function MeetingsTableFilter() {
  const defaultQuery = {
    event_type: '',
    meeting_from_date: '',
    meeting_to_date: '',
  };
  const { filters, setFilters } = useFilter({ defaultQuery });

  const handleClearFilters = () => {
    setFilters({
      event_type: '',
      meeting_from_date: '',
      meeting_to_date: '',
    });
  };

  const showClearFilters = hasActiveFilters(filters, defaultQuery, [
    'irc',
    'type',
    'status',
  ]);

  return (
    <Group gap="sm" wrap="wrap">
      <MultiSelectWithCheckbox
        checkboxProps={{
          color: 'blue.5',
        }}
        c="dimmed"
        leftSection={<IconFilter size={14} />}
        size="xs"
        data={EVENT_TYPE_OPTIONS}
        placeholder="Event Type"
        selectedCountLabel="{count} Event Types"
        classNames={{
          inputField: '!w-[150px]',
        }}
        value={filters.event_type ? filters.event_type.split(',') : []}
        onChange={(value) => {
          setFilters({ event_type: value.join(',') });
        }}
        clearable
      />
      <DatePickerInput
        miw="10%"
        value={[
          filters?.meeting_from_date
            ? dayjs(filters.meeting_from_date).isValid()
              ? dayjs(filters.meeting_from_date).toDate()
              : null
            : null,

          filters?.meeting_to_date
            ? dayjs(filters.meeting_to_date).isValid()
              ? dayjs(filters.meeting_to_date).toDate()
              : null
            : null,
        ]}
        allowSingleDateInRange
        id="appointment-date"
        type="range"
        size="xs"
        valueFormat="DD MMM, YYYY"
        rightSection={null}
        clearable
        placeholder="Date Range"
        leftSection={<IconCalendar size={18} />}
        fz="xs"
        classNames={{
          input: 'text-ellipsis overflow-hidden line-clamp-1',
        }}
        onChange={(value) => {
          if (value && value.length === 2) {
            const [start, end] = value;

            const startDate = start ? dayjs(start).format('YYYY-MM-DD') : '';
            const endDate = end ? dayjs(end).format('YYYY-MM-DD') : '';

            setFilters({
              meeting_from_date: startDate,
              meeting_to_date: endDate,
            });
          } else {
            setFilters({
              meeting_from_date: '',
              meeting_to_date: '',
            });
          }
        }}
      />
      {showClearFilters && (
        <ClearFilterButton onClick={handleClearFilters} size="xs" />
      )}
    </Group>
  );
}
