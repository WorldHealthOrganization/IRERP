import { SegmentedControl } from '@mantine/core';

interface periodSelectorProps {
  filters: {
    status?: string;
  };
  setFilters: (filters: { status: string }) => void;
}
export default function PeriodSelector({
  filters,
  setFilters,
}: periodSelectorProps) {
  return (
    <>
      {/* <MultiSelectWithCheckbox
        checkboxProps={{
          color: 'blue.5',
        }}
        size="sm"
        placeholder="Period"
        rightSection={<IconChevronDown size={14} />}
        data={[
          { label: 'Active', value: 'active' },
          { label: 'Inactive', value: 'inactive' },
          { label: 'Resigned', value: 'resigned' },
          { label: 'Tenure Completed', value: 'tenure_completed' },
        ]}
        value={filters.period ? filters.period.split(',') : []}
        onChange={(value) => {
          setFilters({ period: value.join(',') });
        }}
      /> */}
      <SegmentedControl
        data-testid="period-selector"
        defaultValue=""
        size="md"
        radius="xl"
        classNames={{
          root: '!p-0 !gap-0 !border !border-gray-200 !rounded-xl',
          control: '!m-0 !p-0 !rounded-none data-[active=true]:!bg-white',
          label: 'text-sm text-gray-600 data-[active=true]:!text-black',
          indicator: '!rounded-xl !shadow-none !border-none',
          innerLabel: '!p-2',
        }}
        data={[
          {
            label: `Active`,
            value: 'active',
          },
          {
            label: `Inactive`,
            value: 'inactive',
          },
        ]}
        value={filters.status || 'active'}
        onChange={(value: string) => setFilters({ status: value })}
      />
    </>
  );
}
