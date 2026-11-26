import ClearFilterButton from '@components/ClearFilterButton';
import MultiSelectWithCheckbox from '@components/MultiSelectWithCheckbox';
import { SearchInput } from '@components/SearchInput';
import {
  Flex,
  rem,
  SegmentedControl,
  Stack,
  useMantineTheme,
} from '@mantine/core';
import { DatePickerInput } from '@mantine/dates';
import { IconCalendar, IconFilter } from '@tabler/icons-react';
import dayjs from 'dayjs';

export interface ResearchRegistryFilters {
  registry_search?: string;
  study_type?: string;
  is_clinical_trial?: string;
  from_date?: string;
  to_date?: string;
  status?: string;
  submission_from_date?: string;
  submission_to_date?: string;
  approved_from_date?: string;
  approved_to_date?: string;
  research_start_from_date?: string;
  research_start_to_date?: string;
}

interface FilterBarProps {
  filters: Partial<ResearchRegistryFilters>;
  setFilters: (values: Partial<ResearchRegistryFilters>) => void;
  protocolStudyDesignTypes: { label: string; value: string }[];
  onClearFilters?: () => void;
  showClearFilters?: boolean;
}

export default function FilterBar({
  filters,
  setFilters,
  protocolStudyDesignTypes,
  onClearFilters,
  showClearFilters = false,
}: FilterBarProps) {
  const theme = useMantineTheme();

  return (
    <Stack gap="md">
      <Flex justify="space-between" wrap="wrap" gap="sm">
        <SearchInput
          value={filters?.registry_search || ''}
          onChange={(value) => setFilters({ registry_search: value })}
          placeholder="Search by title, keywords, health condition, geographic area, IRC, institute, PI name..."
          size="sm"
          style={{ flex: 1, maxWidth: rem(700) }}
        />
        <SegmentedControl
          value={filters.status ?? ''}
          onChange={(value) => setFilters({ status: value })}
          data={[
            { label: 'All', value: '' },
            { label: 'Ongoing', value: 'ongoing' },
            { label: 'Completed', value: 'completed' },
          ]}
          size="sm"
        />
        {showClearFilters && onClearFilters && (
          <ClearFilterButton onClick={onClearFilters} size="sm" />
        )}
      </Flex>

      <Flex gap="sm" wrap="wrap">
        <MultiSelectWithCheckbox
          checkboxProps={{ color: 'blue.5' }}
          c={theme.colors?.red?.[5]}
          leftSection={<IconFilter size={14} />}
          size="sm"
          data={protocolStudyDesignTypes}
          placeholder="Protocol Type"
          classNames={{ inputField: '!w-[120px]' }}
          value={filters.study_type ? filters.study_type.split(',') : []}
          onChange={(value) => {
            setFilters({ study_type: value.join(',') });
          }}
          style={{ flex: 1, maxWidth: rem(250) }}
          clearable
        />

        <DatePickerInput
          type="range"
          size="sm"
          valueFormat="DD MMM, YYYY"
          placeholder="Submission Date"
          leftSection={<IconCalendar size={14} />}
          allowSingleDateInRange
          clearable
          style={{ flex: 1, maxWidth: rem(250) }}
          value={[
            filters.submission_from_date
              ? dayjs(filters.submission_from_date).isValid()
                ? dayjs(filters.submission_from_date).toDate()
                : null
              : null,
            filters.submission_to_date
              ? dayjs(filters.submission_to_date).isValid()
                ? dayjs(filters.submission_to_date).toDate()
                : null
              : null,
          ]}
          onChange={(value) => {
            if (value && value.length === 2) {
              const [start, end] = value;
              setFilters({
                submission_from_date: start
                  ? dayjs(start).format('YYYY-MM-DD')
                  : '',
                submission_to_date: end ? dayjs(end).format('YYYY-MM-DD') : '',
              });
            } else {
              setFilters({
                submission_from_date: '',
                submission_to_date: '',
              });
            }
          }}
        />

        <DatePickerInput
          type="range"
          size="sm"
          valueFormat="DD MMM, YYYY"
          placeholder="Approved Date"
          leftSection={<IconCalendar size={14} />}
          allowSingleDateInRange
          clearable
          style={{ flex: 1, maxWidth: rem(250) }}
          value={[
            filters.approved_from_date
              ? dayjs(filters.approved_from_date).isValid()
                ? dayjs(filters.approved_from_date).toDate()
                : null
              : null,
            filters.approved_to_date
              ? dayjs(filters.approved_to_date).isValid()
                ? dayjs(filters.approved_to_date).toDate()
                : null
              : null,
          ]}
          onChange={(value) => {
            if (value && value.length === 2) {
              const [start, end] = value;
              setFilters({
                approved_from_date: start
                  ? dayjs(start).format('YYYY-MM-DD')
                  : '',
                approved_to_date: end ? dayjs(end).format('YYYY-MM-DD') : '',
              });
            } else {
              setFilters({
                approved_from_date: '',
                approved_to_date: '',
              });
            }
          }}
        />

        <DatePickerInput
          type="range"
          size="sm"
          valueFormat="DD MMM, YYYY"
          placeholder="Research Start Date"
          leftSection={<IconCalendar size={14} />}
          allowSingleDateInRange
          clearable
          style={{ flex: 1, maxWidth: rem(250) }}
          value={[
            filters.research_start_from_date
              ? dayjs(filters.research_start_from_date).isValid()
                ? dayjs(filters.research_start_from_date).toDate()
                : null
              : null,
            filters.research_start_to_date
              ? dayjs(filters.research_start_to_date).isValid()
                ? dayjs(filters.research_start_to_date).toDate()
                : null
              : null,
          ]}
          onChange={(value) => {
            if (value && value.length === 2) {
              const [start, end] = value;
              setFilters({
                research_start_from_date: start
                  ? dayjs(start).format('YYYY-MM-DD')
                  : '',
                research_start_to_date: end
                  ? dayjs(end).format('YYYY-MM-DD')
                  : '',
              });
            } else {
              setFilters({
                research_start_from_date: '',
                research_start_to_date: '',
              });
            }
          }}
        />
      </Flex>
    </Stack>
  );
}
