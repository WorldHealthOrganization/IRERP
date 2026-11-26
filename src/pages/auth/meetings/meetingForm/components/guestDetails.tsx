import { IListReponse } from '@/interface/api.interface';
import { TUser } from '@/validations/user.validation';
import FormElements from '@components/Form/Elements';
import useFetch from '@hooks/useFetch';
import {
  ActionIcon,
  Button,
  ComboboxItem,
  Flex,
  Stack,
  Text,
} from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import { IconX } from '@tabler/icons-react';
import { useMemo, useState } from 'react';
import { MeetingFormValues } from '../../meeting.interface';

type TGuestOption = ComboboxItem & {
  id?: string;
  full_name?: string;
  phone?: string;
};

const getOptions = (user: TUser): TGuestOption => ({
  value: user.email,
  label: user.email,
  full_name: user.fullname,
  phone: user.phone_number,
  id: user.id,
});

export default function GuestDetails({
  form,
}: {
  form: UseFormReturnType<MeetingFormValues>;
}) {
  const [search, setSearch] = useState<string>('');
  const users = useFetch<'get', IListReponse<TUser>>(
    `/profiles/`,
    'get',
    {},
    `email=${search}`,
  );

  // Memoized so a re-render of this component does not give every guest row a
  // brand new options array.
  const options = useMemo<TGuestOption[]>(
    () => users?.data?.data?.results.map(getOptions) ?? [],
    [users?.data?.data?.results],
  );

  return (
    <Stack bg="gray.0" p="sm" className="rounded-lg">
      <Text fz="caption_l" fw="500">
        Guests Details
      </Text>
      <Text fz="caption_l" c="dimmed">
        Add non-platform users as external guests by entering their Email, Full
        Name, and Phone Number to include them in the visit and ensure they
        receive related notifications.
      </Text>
      <Stack mt="xs">
        {(form.getValues().guests || [])?.map((_, index) => (
          <GuestItem
            key={index}
            index={index}
            options={options}
            form={form}
            setSearch={setSearch}
            search={search}
            isUsersLoading={users.isLoading}
          />
        ))}
        <Button
          w="fit-content"
          type="button"
          size="compact-md"
          fz="caption_m"
          radius="md"
          onClick={() => {
            form.insertListItem('guests', {
              email: '',
              name: '',
              phone: '',
              profile: null,
            });
            setSearch('');
          }}
        >
          Add Guest
        </Button>
      </Stack>
    </Stack>
  );
}

function GuestItem({
  index,
  options,
  form,
  setSearch,
}: {
  index: number;
  options: TGuestOption[];
  form: UseFormReturnType<MeetingFormValues>;
  setSearch: (value: string) => void;
  search: string;
  isUsersLoading: boolean;
}) {
  const [typedText, setTypedText] = useState<string>('');
  const currentEmail = form.getValues().guests?.[index]?.email;

  const otherGuestEmails = useMemo(
    () =>
      (form.values.guests || [])
        .map((guest) => guest.email)
        .filter((_, i) => i !== index)
        .join('|'),
    [form.values.guests, index],
  );

  // Fetched users + the email already stored for this guest + whatever is being
  // typed right now. Derived instead of stored so that a re-render or a refetch
  // can never drop a manually entered email from the dropdown.
  const allOptions = useMemo(() => {
    const selectedEmails = otherGuestEmails ? otherGuestEmails.split('|') : [];
    const fetchedOptions = options.filter(
      (opt) => !selectedEmails.includes(opt.value),
    );
    const customEmails = [currentEmail, typedText].filter(
      (email, position, list) =>
        !!email &&
        list.indexOf(email) === position &&
        !fetchedOptions.some((opt) => opt.value === email),
    ) as string[];

    return [
      ...fetchedOptions,
      ...customEmails.map((email) => ({ label: email, value: email })),
    ];
  }, [options, otherGuestEmails, currentEmail, typedText]);

  // A manually entered email is not a platform user, so it is only kept in the
  // searchable input until an option is picked. Commit it when the field loses
  // focus, otherwise the typed value is thrown away.
  const commitEmail = (raw: string) => {
    const email = raw.trim();
    if (!email || email === currentEmail) return;

    const matchedUser = options.find(
      (opt) => opt.value?.toLowerCase() === email.toLowerCase(),
    );

    form.setFieldValue(`guests.${index}.email`, email);
    form.setFieldValue(
      `guests.${index}.profile`,
      matchedUser?.id ? String(matchedUser.id) : null,
    );

    if (matchedUser) {
      form.setFieldValue(`guests.${index}.name`, matchedUser.full_name || '');
      form.setFieldValue(`guests.${index}.phone`, matchedUser.phone || '');
    }
  };

  // Empty string (and not null) is required here: `Select` only resets the
  // visible text when the value it receives is falsy, which is what keeps the
  // cleared email from being restored by Mantine on blur.
  const clearGuest = () => {
    form.setFieldValue(`guests.${index}.email`, '');
    form.setFieldValue(`guests.${index}.name`, '');
    form.setFieldValue(`guests.${index}.phone`, '');
    form.setFieldValue(`guests.${index}.profile`, null);
  };

  const emailInputProps = form.getInputProps(`guests.${index}.email`);

  return (
    <Flex gap="sm" className="relative">
      <FormElements
        type="select"
        label="Email"
        className="grow"
        searchable
        clearable
        data={allOptions}
        data-testid={`guest-email-${index}`}
        onAfterSelect={(_: string | null, option: TGuestOption) => {
          if (!option) {
            clearGuest();
          } else {
            form.setFieldValue(`guests.${index}.name`, option?.full_name || '');
            form.setFieldValue(`guests.${index}.phone`, option?.phone || '');
            form.setFieldValue(
              `guests.${index}.profile`,
              option?.id ? String(option?.id) : null,
            );
          }
          setTypedText('');
          setSearch('');
        }}
        onSearch={(searchKey: string) => {
          setTypedText(searchKey);
          setSearch(searchKey);
        }}
        {...emailInputProps}
        onBlur={() => {
          // Mantine resets the searchable input before calling `onBlur`, so
          // `typedText` still holds whatever the user actually typed.
          const typed = typedText.trim();
          if (typed) {
            commitEmail(typed);
          } else if (currentEmail) {
            // The text was emptied while a value was still stored, otherwise
            // Mantine puts the cleared value back into the input.
            clearGuest();
          }
          setTypedText('');
          setSearch('');
          emailInputProps.onBlur?.();
        }}
      />
      <FormElements
        type="text"
        label="Full Name"
        className="grow"
        data-testid={`guest-name-${index}`}
        {...form.getInputProps(`guests.${index}.name`)}
      />
      <FormElements
        type="text"
        label="Phone Number"
        className="grow"
        data-testid={`guest-phone-${index}`}
        {...form.getInputProps(`guests.${index}.phone`)}
      />
      <ActionIcon
        size="xs"
        variant="subtle"
        className="absolute top-0 right-0 mt-1 mr-1"
        data-testid={`guest-remove-${index}`}
        onClick={() => form.removeListItem('guests', index)}
      >
        <IconX size={14} />
      </ActionIcon>
    </Flex>
  );
}
