import { IListReponse } from '@/interface/api.interface';
import {
  TAnnouncement,
  TAnnouncementType,
} from '@/validations/announcement.validation';
import { SearchInput } from '@components/SearchInput';
import ClearFilterButton from '@components/ClearFilterButton';
import Translation from '@components/Translation';
import useFetch from '@hooks/useFetch';
import useFilter from '@hooks/useFilter';
import {
  Divider,
  Flex,
  Pagination,
  Paper,
  rem,
  Stack,
  Tabs,
  Text,
  useMantineTheme,
} from '@mantine/core';
import NoAnnouncements from '@pages/auth/announcement/components/NoAnnouncements';
import Post from '@pages/auth/announcement/components/Post';
import PostSkeletonLoader from '@pages/auth/announcement/components/postSkeletonLoader';
import queryGenerator from '@utils/queryGenerator';
import { hasActiveFilters } from '@utils/activeFilters';
import { useRolePermission } from '@utils/rolePermissions';
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';

const PAGE_SIZE = 5;

const Announcement = () => {
  const { checkPermission } = useRolePermission();
  const theme = useMantineTheme();
  const defaultQuery = {
    status: 'active',
    announcement_type: '',
    search: '',
    visibility: checkPermission(['admin', 'secretary_admin'])
      ? 'public,admin,member'
      : checkPermission(['chairman', 'member', 'secretary'])
        ? 'public,member'
        : '',
    limit: 'all',
  };
  const { filters, setFilters } = useFilter({ defaultQuery });

  const handleClearFilters = () => {
    setFilters({ search: '' });
  };

  const showClearFilters = hasActiveFilters(filters, defaultQuery, [
    'status',
    'announcement_type',
    'visibility',
    'limit',
  ]);

  const announcementData = useFetch<'get', IListReponse<TAnnouncement>>(
    `/announcements/public`,
    'get',
    {},
    queryGenerator(filters).slice(1),
  );

  const announcementTypeData = useFetch<'get', IListReponse<TAnnouncementType>>(
    '/announcement-types',
    'get',
  );

  const announcementTypes = announcementTypeData?.data?.data?.results ?? [];

  const allAnnouncements = announcementData?.data?.data?.results || [];

  const [activePage, setPage] = useState(1);

  const totalPages = Math.ceil(allAnnouncements.length / PAGE_SIZE);
  useEffect(() => {
    setPage(1);
  }, [filters.announcement_type]);

  const paginatedAnnouncements = [...allAnnouncements]
    .sort(
      (a, b) =>
        new Date(b.created_at ?? 0).getTime() -
        new Date(a.created_at ?? 0).getTime(),
    )
    .slice((activePage - 1) * PAGE_SIZE, activePage * PAGE_SIZE);

  return (
    <Paper bg="white" radius="lg" p={rem(24)}>
      <Stack gap={rem(24)}>
        <Stack gap={rem(8)}>
          <Flex justify="space-between">
            <Text fz="h5" fw={600}>
              <Translation tkey="announcement.title" />
            </Text>
          </Flex>
          <Text fz="body_s" fw={400} c={'dimmed'}>
            <Translation tkey="announcement.info" />
          </Text>
        </Stack>

        {/*  tab and search  */}
        <Flex justify={'space-between'} wrap="wrap">
          <Tabs
            color="blue.5"
            c="gray"
            fw={500}
            value={JSON.stringify(
              filters.announcement_type === null
                ? { name: 'all', id: null }
                : announcementTypes.find(
                    (t) => t.id === filters.announcement_type,
                  ),
            )}
            defaultValue={JSON.stringify({ name: 'all', id: null })}
            onChange={(value) => {
              const parsed = JSON.parse(value || '{}');
              setFilters({
                announcement_type: parsed?.id ?? null,
              });
            }}
          >
            <Tabs.List className="mt-2">
              <Tabs.Tab
                value={JSON.stringify({ name: 'all', id: null })}
                style={{
                  color: filters.announcement_type == null ? 'black' : 'gray',
                }}
              >
                All
              </Tabs.Tab>
              {announcementTypes.map((type) => (
                <Tabs.Tab
                  key={type.id}
                  value={JSON.stringify(type)}
                  style={{
                    color:
                      filters.announcement_type == type.id ? 'black' : 'gray',
                  }}
                >
                  {type.name}
                </Tabs.Tab>
              ))}
            </Tabs.List>
          </Tabs>
          {showClearFilters && (
            <ClearFilterButton onClick={handleClearFilters} size="xs" />
          )}
          <SearchInput
            className="pb-2"
            value={filters?.search || ''}
            onChange={(value) => setFilters({ search: value })}
            w={rem(400)}
            mt={{ base: 'sm', md: 0 }}
            styles={{
              input: {
                backgroundColor: theme.colors.gray[0],
              },
            }}
          />
        </Flex>
      </Stack>
      <Divider />

      {/*  Body  */}
      <Stack align="center">
        {announcementData.isLoading || announcementTypeData.isLoading ? (
          <PostSkeletonLoader />
        ) : allAnnouncements.length > 0 ? (
          <>
            {paginatedAnnouncements.map((announcement: TAnnouncement) => (
              <Post
                key={announcement.id}
                user={announcement.created_by}
                id={announcement.id}
                title={announcement.title}
                tag={announcement.announcement_type ?? ''}
                content={announcement.content ?? ''}
                showLink={false}
                start_date={new Date(announcement.start_date ?? Date.now())}
                profile_image={announcement.profile_photo ?? ''}
                created_date={
                  announcement.created_at
                    ? dayjs(announcement.created_at).format(
                        'YYYY-MM-DD HH:mm:ss',
                      )
                    : 'N/A'
                }
              />
            ))}
            <Pagination
              total={totalPages}
              value={activePage}
              onChange={setPage}
              mt="md"
            />
          </>
        ) : (
          <NoAnnouncements />
        )}
      </Stack>
    </Paper>
  );
};

export default Announcement;
