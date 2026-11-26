import FormElements from '@components/Form/Elements';
import { usePlatformSettings } from '@hooks/useAppSettings';
import { InputLabel, Stack } from '@mantine/core';
import { Dispatch, SetStateAction } from 'react';
import { DrawerFiltersType } from '../userManagement.types';

export default function IRCRoleFilters({
  filters,
  setFilters,
}: {
  filters: DrawerFiltersType;
  setFilters: Dispatch<SetStateAction<DrawerFiltersType>>;
}) {
  const { settings } = usePlatformSettings();
  const rolesFilter =
    typeof filters?.irc_role === 'string'
      ? filters?.irc_role?.split(',')
      : filters?.irc_role;
  return (
    <Stack mb="md">
      <InputLabel mb={0}>{settings?.erc_name} Roles</InputLabel>
      {__IRC_ROLES__.map((role) => (
        <FormElements<'checkbox'>
          key={role.value}
          id="admin"
          type="checkbox"
          label={role.label}
          checked={rolesFilter?.some((item) => item === role.value)}
          onChange={() => {
            const updatedFilters = {
              ...filters,
              irc_role: rolesFilter?.includes(role.value)
                ? rolesFilter?.filter((item) => item !== role.value)
                : [...(rolesFilter || []), role.value],
            };
            setFilters(updatedFilters);
          }}
        />
      ))}
    </Stack>
  );
}
