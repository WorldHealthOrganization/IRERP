import { IListReponse } from '@/interface/api.interface';
import {
  AUTH_EXPLORE_REGISTRIES_INSTITUTES_DETAIL_ROUTE,
  EXPLORE_REGISTRIES_INSTITUTES_DETAIL_ROUTE,
} from '@/route-names';
import { Institute } from '@/validations/institutes.validation';

import ExpandableText from '@components/ExpandableText/expandableText';
import List from '@components/List';
import Translation from '@components/Translation';
import RegistryExportButton from '@components/ExportButton';

import useFetch from '@hooks/useFetch';
import useFilter from '@hooks/useFilter';

import { createRoutePath } from '@utils/route.utils';

import {
  Anchor,
  Autocomplete,
  Avatar,
  Button,
  Group,
  Loader,
  rem,
  Stack,
  Text,
  ThemeIcon,
  Title,
  Tooltip,
  useMantineTheme,
} from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import {
  IconBuildingBank,
  IconFilterOff,
  IconMail,
  IconSearch,
} from '@tabler/icons-react';

import { ColumnDef, createColumnHelper } from '@tanstack/react-table';
import { prettyJoin } from '@utils/stringUtils';

import { useMemo, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import NoData from './components/nodata';

const Institutes = () => {
  const [search, setSearch] = useState('');
  const [debouncedSearch] = useDebouncedValue(search, 300);
  const [searchParams] = useSearchParams();
  const activeSearchParams = searchParams.toString();
  const { filters, setFilters, resetFilters } = useFilter({
    defaultQuery: { search: '' },
  });
  const colHelper = createColumnHelper<Institute>();
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthPath = location.pathname.startsWith('/auth');

  const hasActiveFilters = Boolean(search || filters.search);

  const handleOpenInstituteDetail = (instituteId?: Institute['id']) => {
    if (instituteId === null || instituteId === undefined) return;
    const path = createRoutePath(
      { instituteId: String(instituteId) },
      isAuthPath
        ? AUTH_EXPLORE_REGISTRIES_INSTITUTES_DETAIL_ROUTE
        : EXPLORE_REGISTRIES_INSTITUTES_DETAIL_ROUTE,
    );
    navigate(path);
  };

  const handleReset = () => {
    setSearch('');
    resetFilters();
  };

  const columns = [
    colHelper.accessor('name', {
      header: 'Institute Name',
      cell: ({ row }) => {
        const instName = row.original.name || 'Unnamed Institute';
        const email = row.original.contact_person_email;

        return (
          <Group
            gap="xs"
            wrap="nowrap"
            align="center"
            onClick={() => handleOpenInstituteDetail(row.original.id)}
            style={{ cursor: 'pointer' }}
            data-testid="institute-name-link"
          >
            <Avatar
              color="blue"
              radius="md"
              size="md"
              variant="light"
              name={instName}
            >
              <IconBuildingBank size={18} />
            </Avatar>
            <Stack gap={rem(1)}>
              <ExpandableText
                text={instName}
                characterLimit={30}
                width={250}
                textProps={{ c: 'blue.6', fw: 500 }}
              />
              {email && (
                <Text size="xs" c="dimmed">
                  {email}
                </Text>
              )}
            </Stack>
          </Group>
        );
      },
      enableSorting: true,
    }),

    colHelper.accessor('address', {
      header: 'Address',
      enableSorting: true,
      cell: ({ row }) => {
        const address = prettyJoin(
          row.original?.city as string,
          row.original?.state as string,
          row.original?.country as string,
        );
        return (
          <ExpandableText
            text={address || '-'}
            characterLimit={30}
            width={250}
            textProps={{ c: 'dimmed', fw: 400 }}
          />
        );
      },
    }),

    colHelper.accessor('contact_person', {
      header: 'Contact Person',
      enableSorting: true,
      cell: ({ row }) => {
        const contactPerson = prettyJoin(
          row.original?.contact_person?.first_name as string,
          row.original?.contact_person?.middle_name as string,
          row.original?.contact_person?.last_name as string,
        );

        if (!contactPerson)
          return (
            <Text c="dimmed" size="sm">
              -
            </Text>
          );

        return (
          <ExpandableText
            text={contactPerson}
            characterLimit={30}
            width={220}
            textProps={{ c: 'gray.7', fw: 400 }}
          />
        );
      },
    }),

    colHelper.display({
      id: 'primary_email',
      header: 'Contact',
      cell: ({ row }) => {
        const email = row.original.contact_person_email;
        if (!email)
          return (
            <Text c="dimmed" size="sm">
              -
            </Text>
          );

        return (
          <Tooltip label={`Contact via ${email}`} withArrow position="top">
            <Anchor href={`mailto:${email}`} underline="never">
              <Button
                leftSection={<IconMail size={14} />}
                variant="light"
                color="blue"
                size="xs"
                radius="md"
              >
                Contact
              </Button>
            </Anchor>
          </Tooltip>
        );
      },
    }),
  ];

  // Fetch suggestions for autocomplete
  const { data: suggestionsData, isLoading } = useFetch<
    'get',
    IListReponse<Institute>
  >(`/institutions/public/?search=${debouncedSearch}`, 'get', {});
  const theme = useMantineTheme();

  const suggestions = useMemo(() => {
    const suggestions = new Set(
      suggestionsData?.data?.results
        .map((inst) => inst.name)
        .filter((name): name is string => name !== undefined) ?? [],
    );
    return Array.from(suggestions);
  }, [suggestionsData?.data?.results]);

  return (
    <>
      <List<Institute>
        containerProps={{
          p: rem(24),
        }}
        title={
          <Group gap="xs" align="center">
            <ThemeIcon variant="light" color="blue" size="lg" radius="md">
              <IconBuildingBank size={20} />
            </ThemeIcon>
            <Stack gap={0}>
              <Title c="black" order={5}>
                <Translation tkey="exploreRegistry.institute.title" />
              </Title>
              <Text size="xs" c="dimmed">
                Explore registered institutions, locations, and primary contacts
              </Text>
            </Stack>
          </Group>
        }
        noData={
          <NoData onResetFilters={hasActiveFilters ? handleReset : undefined} />
        }
        columns={columns as ColumnDef<Institute>[]}
        queryOptions={{ noAuth: true }}
        url="/institutions/public/"
        listHeader={
          <Group justify="space-between" align="center" mb="md" wrap="wrap">
            <Autocomplete
              w={{ base: '100%', sm: rem(350) }}
              data={search.trim().length > 0 ? suggestions : []}
              value={search}
              leftSection={
                isLoading ? <Loader size="1rem" /> : <IconSearch size={18} />
              }
              onChange={(value) => {
                setSearch(value);
                setFilters({ search: value });
              }}
              placeholder="Search for institutes by name..."
              styles={{
                input: {
                  backgroundColor: theme.colors.gray[0],
                  border: 'none',
                  height: rem(42),
                },
              }}
            />
            <Group gap={rem(9)} wrap="wrap">
              <RegistryExportButton
                exportUrl="/institutions/public/export"
                searchParams={activeSearchParams}
                filename={`institutes-registry-${new Date().toISOString().split('T')[0]}`}
              />
              {hasActiveFilters && (
                <Button
                  variant="subtle"
                  color="gray"
                  size="sm"
                  leftSection={<IconFilterOff size={14} />}
                  onClick={handleReset}
                >
                  Reset
                </Button>
              )}
            </Group>
          </Group>
        }
      />
    </>
  );
};

export default Institutes;
