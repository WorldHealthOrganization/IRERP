import { IListReponse } from '@/interface/api.interface';
import { IRC } from '@/interface/irc.interface';
import { IRCMember, TAddMemberSchema } from '@/validations/irc.validation';
import { TUser } from '@/validations/user.validation';
import FormElements from '@components/Form/Elements';
import ProfileAvatar from '@components/profile/viewProfile';
import withForm from '@hocs/withForm';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import useFetch from '@hooks/useFetch';
import {
  ActionIcon,
  Button,
  Flex,
  ScrollArea,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import { modals } from '@mantine/modals';
import { IconSearch, IconX } from '@tabler/icons-react';
import { UseQueryResult } from '@tanstack/react-query';
import { prettyJoin } from '@utils/stringUtils';
import { ChangeEvent, useEffect, useState } from 'react';
import MembershipModal from './membershipModal';

function AddMemberFields({
  form,
  members,
  refetchValidation,
  irc,
}: PropsWithForm<TAddMemberSchema> & {
  members: IRCMember[];
  refetchValidation: UseQueryResult['refetch'];
  irc?: IRC;
}) {
  const [search, setSearch] = useState<string>('');
  const [debouncedSearchValue] = useDebouncedValue(search.toLowerCase(), 1000);
  const handleSearch = (event: ChangeEvent<HTMLInputElement>) => {
    setSearch(event.target.value);
  };

  const ircId = form.getValues().irc;
  const role = form.getValues().role;

  const profiles = useFetch<'get', IListReponse<TUser>>(
    `/profiles/search-for-membership/`,
    'get',
    { enabled: !!search },
    `irc=${ircId}&role=${role}&search=${debouncedSearchValue}`,
  );

  useEffect(() => {
    if (irc?.id) {
      form.setValues({
        irc: irc?.id as ID,
        profile: '',
        role: 'admin',
      });
      form.resetDirty({
        irc: irc?.id as ID,
        profile: '',
        role: 'admin',
      });
    }
  }, [irc]);

  const segmentedRoleValue = form.getValues().role;

  return (
    <Stack>
      <Flex justify="space-between" align="flex-start">
        <Stack gap={0}>
          <Title order={5}>Add New Member</Title>
          <Text c="dimmed" fz="body_s">
            Search for and add members to your team.
          </Text>
        </Stack>
        <ActionIcon
          variant="outline"
          classNames={{ root: 'border-[var(--mantine-color-gray-4)]' }}
          c="gray.6"
          onClick={() => modals.close('add-member')}
        >
          <IconX size={16} stroke={2} />
        </ActionIcon>
      </Flex>
      <FormElements
        type="segmented"
        data={__IRC_ROLES__.sort((a, b) => a.order - b.order)}
        {...form.getInputProps('role')}
      />
      <FormElements
        type="text"
        placeholder={
          segmentedRoleValue === 'admin'
            ? `Search for users to enroll as Admin...`
            : segmentedRoleValue === 'chairman'
              ? `Search for users to enroll as Chairperson...`
              : segmentedRoleValue === 'secretary'
                ? `Search for users to enroll as Secretary...`
                : `Search for users to enroll as Member...`
        }
        size="lg"
        leftSection={<IconSearch size={16} />}
        value={search}
        onChange={handleSearch}
      />
      <ScrollArea.Autosize mah={400}>
        <Stack w="97%">
          {debouncedSearchValue &&
            profiles?.data?.data?.results?.map((profile) => {
              let isAlreadyAMember = false;
              isAlreadyAMember =
                Array.isArray(members) &&
                members.some((m) => m?.profile?.id === profile?.id);

              return (
                <Flex align="center" justify="space-between" key={profile?.id}>
                  <ProfileAvatar
                    src={profile?.image}
                    alt={prettyJoin(
                      profile?.first_name,
                      profile?.middle_name as string,
                      profile?.last_name,
                    )}
                    name={prettyJoin(
                      profile?.first_name ?? '',
                      profile?.middle_name ?? '',
                      profile?.last_name ?? '',
                    )}
                    userId={profile?.id as ID}
                    detailsSlot={<Text c="dimmed">{profile?.email}</Text>}
                    disabled
                  />
                  <Button
                    size="xs"
                    disabled={isAlreadyAMember}
                    onClick={() => {
                      modals.open({
                        modalId: 'membershipModal',
                        centered: true,
                        size: 'xl',
                        withCloseButton: false,
                        children: (
                          <MembershipModal
                            isNew
                            member={
                              {
                                irc: irc?.id as ID,
                                profile: profile,
                                role: form.getValues().role,
                              } as IRCMember
                            }
                            refetchValidation={refetchValidation}
                          />
                        ),
                      });
                    }}
                  >
                    {isAlreadyAMember ? 'Already a member' : 'Add Member'}
                  </Button>
                </Flex>
              );
            })}
        </Stack>
      </ScrollArea.Autosize>
    </Stack>
  );
}

const AddMember = withForm<TAddMemberSchema>({
  url: '/irc/members',
  mode: 'controlled',
  initialValues: {
    irc: '',
    profile: '',
    role: 'admin',
  },
  submitButton: {
    custom: true,
  },

  // @ts-expect-error fixed in another branch
})({ Component: AddMemberFields });

export default AddMember;
