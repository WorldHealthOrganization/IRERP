import { IListReponse } from '@/interface/api.interface';
import { IRCMember } from '@/validations/irc.validation';
import FormElements from '@components/Form/Elements';
import useFetch from '@hooks/useFetch';
import { Avatar, Checkbox, ComboboxItem, Group, Text } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import { MeetingFormValues } from '@pages/auth/meetings/meeting.interface';
import { getRoleDisplayLabel } from '@utils/irc.utils';
import { useMemo } from 'react';

interface TeamMemberOption extends ComboboxItem {
  id: number;
  email: string;
  fullname: string;
  role: string;
  profile: number;
  avatar: string | null;
  phone_number: number;
}

export default function GuestMultiSelect({
  form,
  id,
}: {
  form: UseFormReturnType<MeetingFormValues>;
  id: string;
}) {
  const ircMembers = useFetch<'get', IListReponse<IRCMember>>(
    `/irc/members`,
    'get',
    { enabled: !!id },
    `irc=${id}`,
  );

  // Select options built from the IRC members (one per person)
  type TTeamOption = {
    label: string;
    value: string;
    id: ID;
    email?: string;
    fullname?: string;
    role: string;
    profile: ID;
    avatar: string | null;
    phone?: string | number;
  };
  const teamOptions: TTeamOption[] = useMemo(() => {
    const uniqueIds = new Set();
    return (
      ircMembers?.data?.data?.results?.reduce((acc: TTeamOption[], member) => {
        const id = member?.profile?.id;
        if (id && !uniqueIds.has(id)) {
          uniqueIds.add(id);
          acc.push({
            label: `${member?.profile?.fullname}(${getRoleDisplayLabel(member.role) || 'IRC Member'})`,
            value: id.toString(),
            id,
            email: member?.profile?.email,
            fullname: member?.profile?.fullname,
            role: member?.role || 'IRC Member',
            profile: id,
            avatar: member?.profile?.image || null,
            phone: member?.profile?.phone_number,
          });
        }
        return acc;
      }, []) || []
    );
  }, [ircMembers?.data?.data?.results]);

  const selectedValues =
    form.values.team_guests?.map((guest) => guest?.id?.toString()) || [];

  const handleChange = (selectedIds: string[]) => {
    const selectedGuests = selectedIds
      .map((id) => {
        const option = teamOptions?.find((option) => option.value === id);
        if (!option) return null;

        return {
          id: Number(option.id),
          name: option.fullname,
          email: option.email,
          role: option.role,
          profile: Number(option.profile),
          phone: option.phone,
        };
      })
      .filter(Boolean) as {
      id: number;
      email: string;
      role: string;
      profile: number;
    }[];

    form.setFieldValue('team_guests', selectedGuests);
  };

  return (
    // @ts-expect-error - fix later
    <FormElements
      type="multi-select"
      data={teamOptions}
      label="Team For Visit"
      placeholder="Select Team..."
      value={selectedValues}
      onChange={handleChange}
      error={form.errors.team_guests}
      searchable
      renderOption={({
        option,
        checked,
      }: {
        option: TeamMemberOption;
        checked: boolean;
      }) => (
        <Group gap="xs">
          <Checkbox checked={checked} />
          <Avatar
            src={option.avatar}
            size="sm"
            radius="full"
            name={option.fullname}
          />
          <div style={{ flex: 1 }}>
            <Text size="sm" fw={500}>
              {option.fullname}
            </Text>
            <Text size="xs" c="dimmed">
              {getRoleDisplayLabel(option.role)}
            </Text>
          </div>
        </Group>
      )}
    />
  );
}
