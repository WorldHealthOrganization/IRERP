import { SegmentedControl } from '@mantine/core';

interface ActiveStatusProps {
  filters: {
    status?: string;
  };
  setFilters: (filters: { status: string }) => void;
}

export default function ActiveStatus({
  filters,
  setFilters,
}: ActiveStatusProps) {
  return (
    <SegmentedControl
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
  );
}

// classNames={{
//   control: '!p-1 before:hidden',
//   root: '!rounded-[var(--mantine-radius-md)] !border-transparent',
//   indicator: '!rounded-[var(--mantine-radius-md)]',
//   innerLabel: '!p-2',
// }}
