import { TUser } from '@/validations/user.validation';
import HelperText from '@components/Form/helperText';
import useTranslation from '@hooks/useTranslation';
import {
  Box,
  Flex,
  InputWrapper,
  InputWrapperProps,
  Loader,
  Popover,
  rem,
  ScrollAreaAutosize,
  Stack,
  Text,
  TextInputProps,
  ThemeIcon,
} from '@mantine/core';
import { IconPlus } from '@tabler/icons-react';
import { omit } from '@utils/objectUtils';
import { prettyJoin } from '@utils/stringUtils';
import { ChangeEvent, ReactNode, useCallback, useMemo, useState } from 'react';
import { v4 as uuid } from 'uuid';
import { z } from 'zod';
import FormElements from '../Form/Elements';
import ProfileAvatar from '../profile/viewProfile';
import { useUserSearch } from './UserSearchContext';

interface BaseUserSearchProps extends Omit<InputWrapperProps, 'onSelect'> {
  id: string;
  searchKey: string;
  inputProps?: TextInputProps;
  onSelect?: (
    email: string,
    options: { user: Partial<TUser>; isNew: boolean },
  ) => void;
  creatable?: boolean;
}

export type UserSearchProps = BaseUserSearchProps;

// Email validation schema - extracted for reusability
const emailSchema = z.string().email('Please enter a valid email address');

export default function UserSearch({
  id,
  inputProps,
  onSelect,
  creatable = false,
  defaultValue,
  error: formError,
  // ...restProps
}: UserSearchProps) {
  const [search, setSearch] = useState<string>(String(defaultValue) || '');
  const [opened, setOpened] = useState(false);
  const [error, setError] = useState<ReactNode>(null);

  const close = useCallback(() => {
    setOpened(false);
  }, []);

  const { t } = useTranslation();
  const {
    users,
    selectedUsers,
    usersQuery: { isLoading, error: queryError },
    handleSearch: handleAllUserSearch,
    handleSelectUser,
  } = useUserSearch();

  // Memoize filtered options to avoid unnecessary recalculations
  const options = useMemo<TUser[]>(() => {
    if (!users) return [];
    return users.filter((u) => !selectedUsers.some((s) => s.email === u.email));
  }, [selectedUsers, users]);

  // Memoize validation function
  const validateSearch = useCallback(
    (
      value: string = search,
      options?: { mode?: 'change' | 'blur' },
    ): string | null => {
      const { mode = 'change' } = options || {};

      try {
        const parsed = emailSchema.safeParse(value);

        if (!parsed.success && mode === 'change') {
          const errorMessage =
            parsed.error.issues[0]?.message || 'Invalid email';
          setError(errorMessage);
          return null;
        }

        if (parsed.success) {
          return parsed.data;
        }

        return null;
      } catch (err) {
        console.error(err);
        // Fallback error handling
        setError('Invalid email format');
        return null;
      }
    },
    [search],
  );

  const handleSearch = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const value = event.target.value;
      setError(null);
      setSearch(value);
      handleAllUserSearch?.(value);

      // Open dropdown when user starts typing
      if (value && !opened) {
        setOpened(true);
      }
    },
    [handleAllUserSearch],
  );

  const onSelectUser = useCallback(
    (user: TUser | null) => {
      let email = '';

      if (user) {
        email = user.email;
      } else {
        const validatedSearch = validateSearch(search);
        if (!validatedSearch) {
          return;
        }
        email = validatedSearch;
      }

      const selectedUser = user || { email };

      if (user) {
        handleSelectUser(user as TUser);
      } else {
        // Create new user with UUID for non-existing users
        const newUser = {
          ...selectedUser,
          id: uuid(),
          // Ensure backward compatibility by maintaining expected structure
          user: selectedUser || undefined,
        } as TUser;
        handleSelectUser(newUser);
      }

      onSelect?.(selectedUser.email, {
        user: selectedUser,
        isNew: !user,
      });

      setSearch(email || '');
      close();
    },
    [search, validateSearch, handleSelectUser, onSelect, close],
  );

  // Get user ID safely - handles both user.id and user.user?.id patterns
  const getUserId = useCallback((user: TUser): string | number => {
    return user?.id || user?.user?.id || '';
  }, []);

  // Show error state if query failed
  const hasQueryError = queryError && search;

  return (
    <Popover
      width="target"
      opened={opened}
      onClose={close}
      onChange={setOpened}
      offset={-24}
      closeOnClickOutside
      closeOnEscape
      position="bottom-start"
      withArrow={false}
    >
      <Popover.Target>
        <Box px="sm">
          <InputWrapper label={inputProps?.label} error={formError}>
            <FormElements
              id={id}
              type="text"
              w="100%"
              {...omit(inputProps || {}, ['label', 'error'])}
              placeholder="Type here to search user..."
              value={search}
              onChange={handleSearch}
              error={error}
              data-testid="user-search-input"
            />
            <HelperText
              helperText={t(
                'protocols.steps.researchTeams.userSearch.helperText',
              )}
              size="xs"
            />
          </InputWrapper>
        </Box>
      </Popover.Target>

      <Popover.Dropdown>
        <ScrollAreaAutosize mah={rem(300)}>
          {isLoading && (
            <Flex justify="center" align="center" py="sm">
              <Loader size="xs" />
            </Flex>
          )}

          {!!hasQueryError && (
            <Flex justify="center" align="center" py="sm">
              <Text fz="xs" c="red">
                Failed to load users. Please try again.
              </Text>
            </Flex>
          )}

          {search &&
            !isLoading &&
            !hasQueryError &&
            options?.length > 0 &&
            options.map((user: TUser, index: number, arr) => {
              const userId = getUserId(user);
              const userName = prettyJoin(
                user?.first_name,
                user?.middle_name as string,
                user?.last_name,
              );

              return (
                <Stack
                  key={`user-${userId}-${index}`}
                  mb={index < arr.length - 1 ? 'md' : 0}
                  onClick={() => onSelectUser(user)}
                  style={{ cursor: 'pointer' }}
                  className="hover:bg-gray-50 rounded-sm p-1"
                  data-testid={`user-option-${index}`}
                >
                  <Flex>
                    <ProfileAvatar
                      radius="full"
                      userId={userId as ID}
                      name={userName}
                      detailsSlot={
                        <Box>
                          <Text fz="xs" c="dimmed">
                            {user?.email}
                          </Text>
                          {user?.phone_number && (
                            <Text fz="xs" c="dimmed">
                              {user.phone_number}
                            </Text>
                          )}
                        </Box>
                      }
                      src={user?.image || ''}
                      disabled
                    />
                  </Flex>
                </Stack>
              );
            })}

          {/* Create New User Option */}
          {creatable && search && !isLoading && !hasQueryError && (
            <Flex
              align="center"
              py="sm"
              gap="xs"
              onClick={() => onSelectUser(null)}
              style={{ cursor: 'pointer' }}
              className="hover:bg-gray-100 rounded-sm"
              data-testid="create-user-option"
            >
              <ThemeIcon size="xs" radius="xl" variant="subtle">
                <IconPlus size="0.8rem" />
              </ThemeIcon>
              <Text fz="xs">Create "{search}"</Text>
            </Flex>
          )}

          {/* No Users Found */}
          {!creatable &&
            search &&
            !isLoading &&
            !hasQueryError &&
            options?.length === 0 && (
              <Flex justify="center" align="center" py="sm">
                <Text fz="xs" c="dimmed">
                  No users found for "{search}".
                </Text>
              </Flex>
            )}

          {/* Empty State */}
          {!search && (
            <Flex
              h={rem(100)}
              justify="center"
              align="center"
              py="sm"
              bg="gray.0"
            >
              <Text fz="xs" c="dimmed">
                Type to search{creatable ? ' or create ' : ' '}user.
              </Text>
            </Flex>
          )}
        </ScrollAreaAutosize>
      </Popover.Dropdown>
    </Popover>
  );
}

UserSearch.displayName = 'UserSearch';
