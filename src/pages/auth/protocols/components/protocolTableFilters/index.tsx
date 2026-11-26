import ClearFilterButton from '@components/ClearFilterButton';
import FormElements from '@components/Form/Elements';
import MultiSelectWithCheckbox from '@components/MultiSelectWithCheckbox';
import useFilter from '@hooks/useFilter';
import { useProvinceOptions } from '@queries/provinceQuery';
import { Flex } from '@mantine/core';
import { DatePickerInput } from '@mantine/dates';
import { IconCalendar, IconFilter } from '@tabler/icons-react';
import { hasActiveFilters } from '@utils/activeFilters';
import dayjs from 'dayjs';
import { IDefaultQuery } from '../../types/protocolFilters';
import {
  PROTOCOL_CLEAR_FILTERS,
  REVIEW_TYPE_OPTIONS,
  STUDENT_RESEARCH_OPTIONS,
} from './constants/protocolFilter.constants';

interface IFilterProtocolProps {
  defaultQuery: IDefaultQuery;
}

export default function AllProtocolTableFilters({
  defaultQuery,
}: IFilterProtocolProps) {
  const { filters, setFilters } = useFilter({ defaultQuery });
  const provinceOptions = useProvinceOptions();

  const handleClearFilters = () => {
    setFilters(PROTOCOL_CLEAR_FILTERS);
  };

  const showClearFilters = hasActiveFilters(
    filters as Record<string, unknown>,
    defaultQuery as unknown as Record<string, unknown>,
    ['status', 'stage', 'tab', 'irc', 'assigned_irc'],
  );

  return (
    <Flex
      gap="xs"
      align="center"
      wrap="wrap"
      data-testid="all-protocol-table-filters"
    >
      <FormElements
        type="select"
        value={filters?.review_type}
        placeholder="Review Type"
        data={REVIEW_TYPE_OPTIONS}
        size="xs"
        onChange={(value: string) => setFilters({ review_type: value })}
      />
      <FormElements<'select'>
        type="select"
        // Select options are the strings 'true' / 'false'
        value={filters?.is_student_research?.toString() ?? null}
        placeholder="Is student research"
        data={STUDENT_RESEARCH_OPTIONS}
        size="xs"
        onChange={(value: string | null) =>
          setFilters({ is_student_research: value })
        }
      />
      {filters?.status === 'approved' && provinceOptions.length > 0 && (
        <MultiSelectWithCheckbox
          w="fit-content"
          checkboxProps={{
            color: 'blue.5',
          }}
          leftSection={<IconFilter size={14} />}
          size="xs"
          data={provinceOptions}
          placeholder="Province"
          value={filters.province ? filters.province.split(',') : []}
          onChange={(value) => {
            setFilters({ province: value.join(',') });
          }}
          clearable
        />
      )}

      <DatePickerInput
        miw="15%"
        value={[
          filters?.submission_from_date
            ? dayjs(filters.submission_from_date).isValid()
              ? dayjs(filters.submission_from_date).toDate()
              : null
            : null,

          filters?.submission_to_date
            ? dayjs(filters.submission_to_date).isValid()
              ? dayjs(filters.submission_to_date).toDate()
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
              submission_from_date: startDate,
              submission_to_date: endDate,
            });
          } else {
            setFilters({
              submission_from_date: '',
              submission_to_date: '',
            });
          }
        }}
      />
      {showClearFilters && (
        <ClearFilterButton onClick={handleClearFilters} size="xs" />
      )}
    </Flex>
  );
}
