import { IListReponse } from '@/interface/api.interface';
import { TUser } from '@/validations/user.validation';
import FormElements from '@components/Form/Elements';
import useFetch from '@hooks/useFetch';
import { ActionIcon, Flex, ScrollArea, Stack, Text } from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import { modals } from '@mantine/modals';
import { IconSearch, IconX } from '@tabler/icons-react';
import { ChangeEvent, useState } from 'react';
import { useParams } from 'react-router-dom';
import AddMemberListItems from './addMemberListItems';

const ADD_ASSISTANT_SECRETARY_MODAL_ID = 'addAssistantSecretary';

type AddMemberProps = {
  isAccountUser?: boolean;
  modalId?: string;
};

export default function AddMember({
  isAccountUser = false,
  modalId = ADD_ASSISTANT_SECRETARY_MODAL_ID,
}: AddMemberProps) {
  const { id } = useParams();
  const [search, setSearch] = useState<string>('');
  const [debouncedSearchValue] = useDebouncedValue(search.toLowerCase(), 1000);
  const handleSearch = (event: ChangeEvent<HTMLInputElement>) => {
    setSearch(event.target.value);
  };

  const profiles = useFetch<'get', IListReponse<TUser>>(
    `/profiles/search-for-assistant-member`,
    'get',
    { enabled: !!search },
    `${isAccountUser ? `role=account&search=${debouncedSearchValue}` : `search=${debouncedSearchValue}`}`,
  );
  const members = useFetch<'get', IListReponse<{ profile: number }>>(
    `/irc/assistant-members/?irc=${id}${isAccountUser ? '&role=account' : ''}`,
    'get',
    { enabled: true },
  );

  const existingIds = members?.data?.data?.results?.map((m) => m.profile) || [];

  const label = isAccountUser ? 'Account Users' : 'Assistant Secretaries';

  return (
    <Stack gap="lg">
      <Flex justify="space-between" align="flex-start">
        <Stack gap={0}>
          <Text fz="body_m" fw={500} c="gray.12">
            Add {label}
          </Text>
          <Text fz="caption_l" fw={400} c="dimmed">
            {isAccountUser
              ? 'Search for and add Account Users to manage financial tasks for this IRC.'
              : 'Search for and add Assistant Secretaries to support the protocol review workflow for this IRC.'}
          </Text>
        </Stack>
        <ActionIcon
          radius="xxl"
          variant="light"
          c="dimmed"
          size={24}
          onClick={() => modals.close(modalId)}
        >
          <IconX size={14} stroke={2} />
        </ActionIcon>
      </Flex>
      <FormElements
        type="text"
        placeholder={`Search for and add ${label}.`}
        size="lg"
        leftSection={<IconSearch size={16} />}
        value={search}
        onChange={handleSearch}
      />
      <ScrollArea.Autosize mah={400}>
        <Stack w="97%">
          {debouncedSearchValue ? (
            profiles?.data?.data?.results?.length ? (
              profiles.data.data.results.map((profile) => (
                <AddMemberListItems
                  profile={profile}
                  key={profile.id}
                  existingIds={existingIds}
                  isAccountUser={isAccountUser}
                  addModalId={modalId}
                />
              ))
            ) : (
              <Text c="dimmed" fz="sm">
                No {label} found. Try searching with a different name.
              </Text>
            )
          ) : (
            <Text c="dimmed" fz="sm">
              Start typing a name or email address to search for an{' '}
              {isAccountUser ? 'Account User' : 'Assistant Secretary'}.
            </Text>
          )}
        </Stack>
      </ScrollArea.Autosize>
    </Stack>
  );
}
