import { formatInstitutionName } from '@utils/irc.utils';
import { IListReponse } from '@/interface/api.interface';
import { Institute } from '@/validations/institutes.validation';
import useFetch from '@hooks/useFetch';
import { Autocomplete, Loader, useMantineTheme } from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import { IconSearch } from '@tabler/icons-react';
import { Dispatch, SetStateAction, useState } from 'react';
import { DrawerFiltersType } from '../userManagement.types';

export default function InstituteFilters({
  setFilters,
}: {
  // filters: DrawerFiltersType;
  setFilters: Dispatch<SetStateAction<DrawerFiltersType>>;
}) {
  // const statusFilter = [
  //   { label: 'Active', value: 'active' },
  //   { label: 'Inactive', value: 'inactive' },
  //   { label: 'Locked', value: 'locked' },
  //   {
  //     label: 'Pending Email Varification',
  //     value: 'pending_email_verification',
  //   },
  // ];
  const [search, setSearch] = useState('');
  const [debouncedSearch] = useDebouncedValue(search, 300);
  const { data: suggestionsData, isLoading } = useFetch<
    'get',
    IListReponse<Institute>
  >(`/institutions/?search=${debouncedSearch}`, 'get', {});

  // Map institute names to full institute objects
  const suggestions =
    suggestionsData?.data?.results
      .filter(
        (inst) =>
          typeof inst.id !== 'undefined' && typeof inst.name === 'string',
      )
      .map((inst) => ({
        // "Institute, District"; the map below turns it back into the id
        value: formatInstitutionName(inst.name as string, inst.city as string),
        id: inst.id as string,
      })) ?? [];

  const theme = useMantineTheme();
  const nameToIdMap = new Map(
    suggestionsData?.data?.results.map((inst) => [
      formatInstitutionName(inst.name as string, inst.city as string),
      inst.id,
    ]) ?? [],
  );

  return (
    <Autocomplete
      data={suggestions}
      value={search}
      label="Institutions"
      leftSection={
        isLoading ? <Loader size="1rem" /> : <IconSearch size={18} />
      }
      onChange={(value) => {
        setSearch(value);
        const id = nameToIdMap.get(value);
        if (id) {
          setFilters((prev) => ({
            ...prev,
            institutions: [String(id)],
          }));
        }
      }}
      placeholder="Search for institutes..."
      styles={{ input: { backgroundColor: theme.colors.gray[0] } }}
    />
  );
}
