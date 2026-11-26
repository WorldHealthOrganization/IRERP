import { STUDY_DESIGN_TYPES } from '@/constants/protocols';
import { DropdownType } from '@/interface/dropdown.interface';
import ClearFilterButton from '@components/ClearFilterButton';
import FormElements from '@components/Form/Elements';
import { SearchInput } from '@components/SearchInput';
import useDropdownOptions from '@hooks/useDropdownOptions';
import useFilter from '@hooks/useFilter';
import { Flex, Stack } from '@mantine/core';
import { DatePickerInput } from '@mantine/dates';
import { IconCalendar } from '@tabler/icons-react';
import { hasActiveFilters } from '@utils/activeFilters';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import dayjs from 'dayjs';

interface IProtocolFeesFilters {
  account_search?: string;
  study_type?: string;
  research_area?: string;
  research_domain?: string;
  transaction_from_date?: string;
  transaction_to_date?: string;
}

const protocolTypeOptions = Object.values(STUDY_DESIGN_TYPES).map((type) => ({
  label: normalizeSnakeCase(type),
  value: type,
}));

export default function ProtocolFeesFilters() {
  const { filters, setFilters } = useFilter<IProtocolFeesFilters>();
  const [researchAreaOptions, { isLoading: isAreaLoading }] =
    useDropdownOptions({ type: DropdownType.RESEARCH_AREA });
  const [researchDomainOptions, { isLoading: isDomainLoading }] =
    useDropdownOptions({ type: DropdownType.RESEARCH_DOMAIN });

  const handleClearFilters = () => {
    setFilters({
      account_search: '',
      study_type: '',
      research_area: '',
      research_domain: '',
      transaction_from_date: '',
      transaction_to_date: '',
    });
  };

  const showClearFilters = hasActiveFilters(
    filters as Record<string, unknown>,
    {},
  );

  return (
    <Stack gap="xs">
      <SearchInput
        w={{ base: '100%', sm: '48%' }}
        size="xs"
        placeholder="Search PI, Submitter, Research Team, Depositor, Protocol ID, Title, Keyword, Date"
        value={filters?.account_search || ''}
        onChange={(value: string) => setFilters({ account_search: value })}
      />
      <Flex gap="xs" wrap="wrap" align="center">
        <FormElements
          type="select"
          value={filters?.study_type}
          placeholder="Protocol Type"
          data={protocolTypeOptions}
          size="xs"
          clearable
          onChange={(value: string) => setFilters({ study_type: value })}
        />
        <FormElements
          type="select"
          value={filters?.research_area}
          placeholder="Research Area"
          data={researchAreaOptions}
          size="xs"
          loading={isAreaLoading}
          clearable
          onChange={(value: string) => setFilters({ research_area: value })}
        />
        <FormElements
          type="select"
          value={filters?.research_domain}
          placeholder="Research Domain"
          data={researchDomainOptions}
          size="xs"
          loading={isDomainLoading}
          clearable
          onChange={(value: string) => setFilters({ research_domain: value })}
        />
        <DatePickerInput
          miw="15%"
          value={[
            filters?.transaction_from_date
              ? dayjs(filters.transaction_from_date).isValid()
                ? dayjs(filters.transaction_from_date).toDate()
                : null
              : null,
            filters?.transaction_to_date
              ? dayjs(filters.transaction_to_date).isValid()
                ? dayjs(filters.transaction_to_date).toDate()
                : null
              : null,
          ]}
          allowSingleDateInRange
          id="protocol-fees-date"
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
                transaction_from_date: startDate,
                transaction_to_date: endDate,
              });
            } else {
              setFilters({
                transaction_from_date: '',
                transaction_to_date: '',
              });
            }
          }}
        />
        {showClearFilters && (
          <ClearFilterButton onClick={handleClearFilters} size="xs" />
        )}
      </Flex>
    </Stack>
  );
}
