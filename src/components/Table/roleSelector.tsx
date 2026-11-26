import MultiSelectWithCheckbox from '@components/MultiSelectWithCheckbox';
import { IconChevronDown } from '@tabler/icons-react';

interface roleSelectorProps {
  filters: {
    role?: string;
  };
  setFilters: (filters: { role: string }) => void;
}

export default function RoleSelector({
  filters,
  setFilters,
}: roleSelectorProps) {
  const ircRoles = __IRC_ROLES__
    .concat(__ADDITIONAL_IRC_ROLES__)
    .map((role) => {
      return {
        label: role?.label,
        value: role?.value,
      };
    });

  return (
    <>
      <MultiSelectWithCheckbox
        checkboxProps={{
          color: 'blue.5',
        }}
        size="sm"
        placeholder="Role"
        rightSection={<IconChevronDown size={14} />}
        data={ircRoles}
        value={filters.role ? filters.role.split(',') : []}
        onChange={(value) => {
          setFilters({ role: value.join(',') });
        }}
      />
    </>
  );
}
