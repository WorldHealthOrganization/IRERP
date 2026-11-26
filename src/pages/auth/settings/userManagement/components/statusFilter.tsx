import FormElements from '@components/Form/Elements';
import { InputLabel, Stack } from '@mantine/core';
import { Dispatch, SetStateAction } from 'react';
import { DrawerFiltersType } from '../userManagement.types';

export default function StatusFilters({
  filters,
  setFilters,
}: {
  filters: DrawerFiltersType;
  setFilters: Dispatch<SetStateAction<DrawerFiltersType>>;
}) {
  const statusFilter = [
    { label: 'Active', value: 'active' },
    { label: 'Inactive', value: 'inactive' },
    { label: 'Locked', value: 'locked' },
    {
      label: 'Pending Email Verification',
      value: 'pending_email_verification',
    },
  ];

  const currentStatusArray: string[] = Array.isArray(filters.status)
    ? filters.status
    : typeof filters.status === 'string' && filters.status.length > 0
      ? filters.status.split(',')
      : [];

  return (
    <Stack mb="md">
      <InputLabel mb={0}>Status</InputLabel>
      {statusFilter.map((status) => (
        <FormElements<'checkbox'>
          key={status.value}
          id={`status-${status.value}`}
          type="checkbox"
          label={status.label}
          checked={currentStatusArray.includes(status.value)}
          onChange={() => {
            const newStatusArray = currentStatusArray.includes(status.value)
              ? currentStatusArray.filter((item) => item !== status.value)
              : [...currentStatusArray, status.value];
            setFilters({
              ...filters,
              status: newStatusArray.join(','),
            });
          }}
        />
      ))}
    </Stack>
  );
}
