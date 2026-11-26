import { IListReponse } from '@/interface/api.interface';
import { IRCExpiringTenure } from '@/interface/irc.interface';
import { TUser } from '@/validations/user.validation';
import Translation from '@components/Translation';
import ProfileAvatar from '@components/profile/viewProfile';
import useFetch from '@hooks/useFetch';
import { useUserQuery } from '@hooks/useUserQuery';
import queryClient from '@libs/queryClient';
import {
  ActionIcon,
  Button,
  Flex,
  Group,
  ScrollArea,
  SegmentedControl,
  Stack,
  Text,
  TextInput,
  Textarea,
} from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { useForm } from '@mantine/form';
import { useDebouncedValue } from '@mantine/hooks';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import { IconSearch, IconX } from '@tabler/icons-react';
import { toastApiError } from '@utils/api.utils';
import { formatDateToApi } from '@utils/date.utils';
import { prettyJoin } from '@utils/stringUtils';
import { t } from '@utils/translation';
import dayjs from 'dayjs';
import { ChangeEvent, MouseEventHandler, useState } from 'react';
import AssignAdminModal from './assignAdminModal';

type ManageTenureMode = 'extend' | 'assign';

type ExtendTenureFormValues = {
  expiry_date: Date | null;
  reason: string;
};

const ASSIGNABLE_ROLES = __IRC_ROLES__
  .concat(__ADDITIONAL_IRC_ROLES__)
  .filter((role) => ['admin', 'secretary_admin'].includes(role.value));

export default function ManageTenureModal({
  tenure,
}: {
  tenure: IRCExpiringTenure;
}) {
  const [mode, setMode] = useState<ManageTenureMode>('extend');
  const [role, setRole] = useState<string>('admin');
  const [search, setSearch] = useState<string>('');
  const [debouncedSearchValue] = useDebouncedValue(search.toLowerCase(), 1000);
  const userData = useUserQuery();

  const ircName = tenure.irc_name || 'IRC';

  const form = useForm<ExtendTenureFormValues>({
    mode: 'uncontrolled',
    initialValues: {
      expiry_date: null,
      reason: '',
    },
    validate: {
      expiry_date: (value) =>
        value ? null : 'Please select a new expiry date.',
    },
  });

  const extendTenure = useFetch<'post', unknown>(
    `/irc/members/${tenure.id}/extend-tenure/`,
    'post',
    {
      onSuccess() {
        queryClient.invalidateQueries({
          queryKey: ['/my-irc/tenure-expiring/'],
        });
        notifications.show({
          color: 'green',
          title: (
            <Translation tkey="activeSummaryContent.manageTenure.extendSuccessTitle" />
          ),
          message: (
            <Translation tkey="activeSummaryContent.manageTenure.extendSuccessMessage" />
          ),
        });
        modals.close('manageTenureModal');
      },
      onError: (error) => toastApiError(error),
    },
  );

  const profiles = useFetch<'get', IListReponse<TUser>>(
    `/profiles/search-for-membership/`,
    'get',
    { enabled: !!search },
    `irc=${tenure.irc}&role=${role}&search=${debouncedSearchValue}`,
  );

  function handleSearch(event: ChangeEvent<HTMLInputElement>) {
    setSearch((event.target as HTMLInputElement).value);
  }

  function handleExtendTenure(values: ExtendTenureFormValues) {
    extendTenure.mutate({
      expiry_date: formatDateToApi(values.expiry_date) ?? '',
      reason: values.reason,
    });
  }

  function handleAssign(profile: TUser) {
    modals.open({
      modalId: 'assignAdminModal',
      centered: true,
      withCloseButton: false,
      size: 'lg',
      children: (
        <AssignAdminModal tenure={tenure} profile={profile} role={role} />
      ),
    });
  }

  const currentUserId = userData?.data?.data?.id;

  return (
    <Stack>
      <Stack gap={2}>
        <Group justify="space-between" align="flex-start">
          <Text fz="body_l" fw={500} data-testid="manage-tenure-modal-title">
            <Translation tkey="activeSummaryContent.manageTenure.title" />
          </Text>
          <ActionIcon
            data-testid="manage-tenure-close-button"
            radius="xxl"
            variant="light"
            c="dimmed"
            size={24}
            onClick={() => modals.close('manageTenureModal')}
          >
            <IconX size={14} stroke={2} />
          </ActionIcon>
        </Group>
        <Text fz="body_s" c="dimmed">
          <Translation
            tkey="activeSummaryContent.manageTenure.description"
            options={{ IRC: ircName }}
          />
        </Text>
      </Stack>

      <SegmentedControl
        data={[
          {
            value: 'extend',
            label: (
              <Translation tkey="activeSummaryContent.manageTenure.modeExtend" />
            ),
          },
          {
            value: 'assign',
            label: (
              <Translation tkey="activeSummaryContent.manageTenure.modeAssign" />
            ),
          },
        ]}
        value={mode}
        onChange={(value) => setMode(value as ManageTenureMode)}
        data-testid="manage-tenure-mode"
      />

      {mode === 'extend' ? (
        <>
          <DateInput
            data-testid="manage-tenure-expiry-date"
            label={
              <Translation tkey="activeSummaryContent.manageTenure.expiryDateLabel" />
            }
            placeholder="DD/MM/YYYY"
            valueFormat="DD/MM/YYYY"
            minDate={dayjs().add(1, 'day').toDate()}
            {...form.getInputProps('expiry_date')}
          />

          <Textarea
            data-testid="manage-tenure-reason"
            label={
              <Translation tkey="activeSummaryContent.manageTenure.reasonLabel" />
            }
            placeholder="Write a brief description"
            rows={4}
            mb="md"
            {...form.getInputProps('reason')}
          />

          <Group justify="flex-end">
            <Button
              variant="light"
              fz="caption_l"
              data-testid="manage-tenure-cancel"
              onClick={() => modals.close('manageTenureModal')}
            >
              <Translation tkey="activeSummaryContent.manageTenure.cancel" />
            </Button>
            <Button
              fz="caption_l"
              loading={extendTenure.isPending}
              data-testid="manage-tenure-extend-submit"
              onClick={
                form.onSubmit(
                  handleExtendTenure,
                ) as unknown as MouseEventHandler<HTMLButtonElement>
              }
            >
              <Translation tkey="activeSummaryContent.manageTenure.extendSubmit" />
            </Button>
          </Group>
        </>
      ) : (
        <>
          <Text fz="body_s" fw={500}>
            <Translation tkey="activeSummaryContent.manageTenure.roleLabel" />
          </Text>
          <SegmentedControl
            data={ASSIGNABLE_ROLES}
            value={role}
            onChange={setRole}
            w="50%"
            data-testid="manage-tenure-role"
          />

          <TextInput
            placeholder={
              role === 'admin'
                ? t('activeSummaryContent.manageTenure.searchPlaceholderAdmin')
                : t(
                    'activeSummaryContent.manageTenure.searchPlaceholderSecretaryAdmin',
                  )
            }
            size="lg"
            leftSection={<IconSearch size={16} />}
            value={search}
            onChange={handleSearch}
            data-testid="manage-tenure-search"
          />

          <ScrollArea.Autosize mah={400}>
            <Stack w="97%">
              {debouncedSearchValue &&
                profiles?.data?.data?.results?.map((profile) => {
                  const isSelf = profile?.id === currentUserId;

                  return (
                    <Flex
                      align="center"
                      justify="space-between"
                      key={profile?.id}
                    >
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
                        disabled={isSelf}
                        data-testid="manage-tenure-assign"
                        onClick={() => handleAssign(profile)}
                      >
                        <Translation tkey="activeSummaryContent.manageTenure.assign" />
                      </Button>
                    </Flex>
                  );
                })}
            </Stack>
          </ScrollArea.Autosize>

          <Group justify="flex-end">
            <Button
              variant="light"
              fz="caption_l"
              data-testid="manage-tenure-cancel"
              onClick={() => modals.close('manageTenureModal')}
            >
              <Translation tkey="activeSummaryContent.manageTenure.cancel" />
            </Button>
          </Group>
        </>
      )}
    </Stack>
  );
}
