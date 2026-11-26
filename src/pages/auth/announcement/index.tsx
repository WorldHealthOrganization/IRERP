import { IListReponse } from '@/interface/api.interface';
import { SUPERADMIN_ANNOUNCEMENT_FORM_ROUTE } from '@/route-names';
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
  Button,
  Container,
  Divider,
  Flex,
  Group,
  NativeSelect,
  Pagination,
  rem,
  Stack,
  Tabs,
  Text,
  Title,
  useMantineTheme,
} from '@mantine/core';
import { IconFilter, IconPlus } from '@tabler/icons-react';
import { hasActiveFilters } from '@utils/activeFilters';
import queryGenerator from '@utils/queryGenerator';
import { useRolePermission } from '@utils/rolePermissions';
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import NoAnnouncements from './components/NoAnnouncements';
import Post from './components/Post';
import PostSkeletonLoader from './components/postSkeletonLoader';

const PAGE_SIZE = 5;

const Announcements = () => {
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
    `/announcements/`,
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

  const navigate = useNavigate();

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
    <Container
      p="md"
      size="xxxl"
      bg={'white'}
      w="100%"
      style={{ borderRadius: theme.radius.md }}
    >
      <Stack gap={rem(24)}>
        <Stack gap={rem(4)}>
          <Flex justify="space-between">
            <Title order={6}>
              <Translation tkey="announcement.title" />
            </Title>

            {checkPermission(['super_admin']) && (
              <Button
                leftSection={<IconPlus size={18} />}
                onClick={() => navigate(SUPERADMIN_ANNOUNCEMENT_FORM_ROUTE)}
                fz="caption_l"
                radius={theme.radius.lg}
              >
                <Translation tkey="announcement.addBtn" />
              </Button>
            )}
          </Flex>
          <Text fz="body_s" c={'dimmed'}>
            <Translation tkey="announcement.info" />
          </Text>
        </Stack>
        <Flex justify={'space-between'}>
          <Group className="-mb-2">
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
              <Tabs.List>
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

            {checkPermission(['super_admin']) && (
              <NativeSelect
                c={theme.colors?.red?.[5]}
                leftSection={<IconFilter size={14} />}
                size="xs"
                defaultValue={'active'}
                data={[
                  { value: 'active', label: 'Active' },
                  { value: 'archived', label: 'Archived' },
                  { value: 'scheduled', label: 'Scheduled' },
                ]}
                onChange={(event) => {
                  setFilters({ status: event.target.value });
                }}
              />
            )}
          </Group>
          {showClearFilters && (
            <ClearFilterButton onClick={handleClearFilters} size="xs" />
          )}
          <SearchInput
            className="pb-1.5"
            value={filters?.search || ''}
            onChange={(value) => setFilters({ search: value })}
          />
        </Flex>
      </Stack>
      <Divider />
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
                profile_image={announcement.profile_photo ?? ''}
                created_date={
                  announcement.created_at
                    ? dayjs(announcement.created_at).format('YYYY-MM-DD')
                    : 'N/A'
                }
                start_date={new Date(announcement.start_date ?? Date.now())}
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
    </Container>
  );
};

export default Announcements;
