import { IListReponse } from '@/interface/api.interface';
import { TUser } from '@/validations/user.validation';
import useFetch from '@hooks/useFetch';
import { useDebouncedValue } from '@mantine/hooks';
import { UseQueryResult } from '@tanstack/react-query';
import { useUserQuery } from '@hooks/useUserQuery';

import {
  createContext,
  PropsWithChildren,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';

interface UserSearchContextType {
  search: string;
  users: TUser[];
  selectedUsers: TUser[];
  usersQuery: UseQueryResult<IListReponse<TUser>, unknown>;
  handleSearch: (str: string) => void;
  handleSelectUser: (user: TUser) => void;
  removeSelectedUser: (userId: ID) => void;
  // Additional utility methods for better UX
  clearSearch: () => void;
  clearSelectedUsers: () => void;
  isUserSelected: (userId: ID) => boolean;
}

const UserSearchContext = createContext<UserSearchContextType | null>(null);

interface UserSearchProviderProps {
  searchKey?: string;
  debounceMs?: number; // Allow customizable debounce
  limit?: number; // Allow customizable result limit
}

export default function UserSearchProvider({
  children,
  searchKey = 'search',
  debounceMs = 1000,
  limit = 10,
}: PropsWithChildren<UserSearchProviderProps>) {
  const [search, setSearch] = useState<string>('');
  const [allSelectedUsers, setAllSelectedUsers] = useState<TUser[]>([]);
  const profile = useUserQuery();

  // Use configurable debounce delay
  const [debouncedSearchValue] = useDebouncedValue(
    search.toLowerCase().trim(),
    debounceMs,
  );

  const handleSearch = useCallback((str: string) => {
    setSearch(str);
  }, []);

  // Build query string with proper encoding
  const queryString = useMemo(() => {
    if (!debouncedSearchValue) return '';

    const params = new URLSearchParams();
    params.set(searchKey, debouncedSearchValue);
    params.set('limit', limit.toString());

    return params.toString();
  }, [debouncedSearchValue, searchKey, limit]);

  const profileData = useFetch<'get', IListReponse<TUser>>(
    '/profiles',
    'get',
    {
      enabled: !!debouncedSearchValue,
      // Add retry logic for better UX
      retry: 2,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    },
    queryString,
  );

  const users = useMemo(() => {
    return (profileData.data?.data?.results || []).filter((u) => {
      if (u.email === profile.data?.data.email) return false;
      return true;
    });
  }, [profileData.data?.data?.results]);

  const handleSelectUser = useCallback((user: TUser) => {
    if (!user?.id && !user?.email) {
      console.warn(
        'UserSearchProvider: Invalid user object provided to handleSelectUser',
      );
      return;
    }

    setAllSelectedUsers((prev) => {
      const existingIndex = prev.findIndex(
        (u) => u.id === user.id || (u.email && u.email === user.email),
      );

      if (existingIndex >= 0) {
        // Remove user if already selected (toggle behavior)
        return prev.filter((_, index) => index !== existingIndex);
      } else {
        // Add user if not selected
        return [...prev, user];
      }
    });
  }, []);

  const removeSelectedUser = useCallback((userId: ID) => {
    if (!userId) {
      console.warn(
        'UserSearchProvider: Invalid userId provided to removeSelectedUser',
      );
      return;
    }

    setAllSelectedUsers((prev) =>
      prev.filter((u) => String(u.id) !== String(userId)),
    );
  }, []);

  // Additional utility methods
  const clearSearch = useCallback(() => {
    setSearch('');
  }, []);

  const clearSelectedUsers = useCallback(() => {
    setAllSelectedUsers([]);
  }, []);

  const isUserSelected = useCallback(
    (userId: ID): boolean => {
      if (!userId) return false;
      return allSelectedUsers.some((u) => String(u.id) === String(userId));
    },
    [allSelectedUsers],
  );

  // Memoize context value to prevent unnecessary re-renders
  const contextValue = useMemo<UserSearchContextType>(
    () => ({
      search,
      users,
      selectedUsers: allSelectedUsers,
      usersQuery: profileData,
      handleSearch,
      handleSelectUser,
      removeSelectedUser,
      clearSearch,
      clearSelectedUsers,
      isUserSelected,
    }),
    [
      search,
      users,
      allSelectedUsers,
      profileData,
      handleSearch,
      handleSelectUser,
      removeSelectedUser,
      clearSearch,
      clearSelectedUsers,
      isUserSelected,
    ],
  );

  return (
    <UserSearchContext.Provider value={contextValue}>
      {children}
    </UserSearchContext.Provider>
  );
}

export function useUserSearch(): UserSearchContextType {
  const context = useContext(UserSearchContext);

  if (!context) {
    throw new Error('useUserSearch must be used within a UserSearchProvider');
  }

  return context;
}

// Additional hook for checking if provider is available (useful for conditional rendering)
export function useUserSearchOptional(): UserSearchContextType | null {
  return useContext(UserSearchContext);
}
