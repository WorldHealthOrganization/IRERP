import { formatInstitutionName } from '@utils/irc.utils';
import { IListReponse } from '@/interface/api.interface';
import type { IrcRegistry } from '@/validations/ircRegistry.validation';
import ExpandableText from '@components/ExpandableText/expandableText';
import List from '@components/List';
import MultiSelectWithCheckbox from '@components/MultiSelectWithCheckbox';
import Translation from '@components/Translation';
import RegistryExportButton from '@components/ExportButton';
import { useAppBrandingData } from '@hooks/useAppBrandingData';
import { usePlatformSettings } from '@hooks/useAppSettings';
import useFetch from '@hooks/useFetch';
import useFilter from '@hooks/useFilter';
import useTranslation from '@hooks/useTranslation';
import {
  Anchor,
  Autocomplete,
  Avatar,
  Button,
  Group,
  Loader,
  rem,
  Stack,
  Tabs,
  Text,
  ThemeIcon,
  Title,
  useMantineTheme,
} from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import { modals } from '@mantine/modals';
import {
  IconBuildingCommunity,
  IconFilter,
  IconFilterOff,
  IconSearch,
} from '@tabler/icons-react';
import { ColumnDef, createColumnHelper } from '@tanstack/react-table';
import spreadOnCondition from '@utils/spreadOnCondition';
import { prettyJoin } from '@utils/stringUtils';
import dayjs from 'dayjs';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import NoData from './components/nodata';
import RegistryIrcDetailsModal from './registryIrcDetailsModal';
import { formatIrcName } from '@utils/irc.utils';

const IrcRegistry = () => {
  const { t } = useTranslation();
  const colHelper = createColumnHelper<IrcRegistry>();
  const theme = useMantineTheme();
  const { brandingData } = useAppBrandingData();
  const [search, setSearch] = useState('');
  const { settings } = usePlatformSettings();
  const { filters, setFilters, resetFilters } = useFilter({
    defaultQuery: {
      search: '',
      irc_status: 'active',
      year: '',
      address: '',
    },
  });
  const [debouncedSearch] = useDebouncedValue(search, 300);
  const [searchParams] = useSearchParams();
  const activeSearchParams = searchParams.toString();

  const hasActiveFilters = Boolean(
    search || filters.search || filters.year || filters.address,
  );

  const handleReset = () => {
    setSearch('');
    resetFilters();
  };

  const columns = useMemo(
    () => [
      colHelper.accessor('name', {
        id: 'irc_name',
        header: settings?.erc_name
          ? t('exploreRegistry.table.header', {
              IRC: settings?.erc_name,
            })
          : t('exploreRegistry.table.header', { IRC: 'IRC' }),
        enableSorting: true,
        cell: ({ row }) => {
          const ircName =
            formatIrcName(row.original?.name, row.original?.district) ||
            'Unnamed IRC';

          return (
            <Group gap="xs" wrap="nowrap" align="center">
              <Avatar
                color="blue"
                radius="md"
                size="md"
                variant="light"
                name={ircName}
              >
                <IconBuildingCommunity size={18} />
              </Avatar>
              <Text
                onClick={() =>
                  modals.open({
                    modalId: 'registryIrcDetailsModal',
                    size: rem(570),
                    children: (
                      <RegistryIrcDetailsModal ircId={row.original?.id as ID} />
                    ),
                    centered: true,
                    withCloseButton: false,
                  })
                }
                fw={500}
                style={{ cursor: 'pointer' }}
                c="blue.6"
                size="sm"
                maw={rem(250)}
              >
                <ExpandableText
                  text={ircName}
                  characterLimit={25}
                  width={250}
                  textProps={{ c: 'blue.6', fw: 500 }}
                />
              </Text>
            </Group>
          );
        },
      }),
      colHelper.accessor('registration_date', {
        header: 'Registration Date',
        enableSorting: true,
        cell: ({ row }) => {
          return (
            <Text c="dimmed" size="sm">
              {row.original?.registration_date
                ? dayjs(new Date(row.original?.registration_date)).format(
                    'MMM D, YYYY',
                  )
                : '-'}
            </Text>
          );
        },
      }),
      colHelper.accessor('institution_name', {
        id: 'institution_name',
        header: 'Institution Name',
        enableSorting: true,
        cell: ({ row }) => (
          <ExpandableText
            text={
              formatInstitutionName(
                row.original.institution_name,
                row.original.institution_district,
              ) || '-'
            }
            characterLimit={20}
            width={250}
            textProps={{ c: 'dimmed', fw: 400 }}
          />
        ),
      }),
      colHelper.accessor('address', {
        header: 'Address',
        enableSorting: true,
        cell: ({ row }) => {
          const address = prettyJoin(
            row.original.address?.city as string,
            row.original.address?.state as string,
          );
          return (
            <ExpandableText
              text={address || '-'}
              characterLimit={20}
              width={250}
              textProps={{ c: 'dimmed', fw: 400 }}
            />
          );
        },
      }),
      colHelper.accessor('no_of_protocols_reviewed', {
        header: 'Reviewed Protocols',
        enableSorting: true,
        cell: ({ row }) => {
          return (
            <Text c="dimmed" size="sm">
              {row.original.no_of_protocols_reviewed || 0}
            </Text>
          );
        },
      }),
      ...(spreadOnCondition(filters.irc_status === 'active', [
        colHelper.accessor('admins', {
          id: 'admins',
          header: 'Admins',
          enableSorting: true,
          cell: ({ row }) => {
            const admins = row.original?.admins || [];

            return admins.length > 0 ? (
              admins.map((admin, index) => (
                <Anchor
                  href={`mailto:${row.original?.contact_person?.email}`}
                  c="dimmed"
                  key={index}
                >
                  <Stack gap={rem(5)}>
                    <ExpandableText
                      text={admin || ''}
                      characterLimit={20}
                      width={250}
                      textProps={{ c: 'dimmed', fw: 400 }}
                    />
                  </Stack>
                </Anchor>
              ))
            ) : (
              <Text c="dimmed" size="sm">
                No Admins
              </Text>
            );
          },
        }),
      ]) as []),
      ...(spreadOnCondition(filters.irc_status === 'active', [
        colHelper.accessor('irc_member_count', {
          id: 'irc_member_count',
          header: 'Members',
          enableSorting: true,
          cell: ({ row }) => {
            return (
              <Text c="dimmed" size="sm">
                {row.original?.irc_member_count ?? 0}
              </Text>
            );
          },
        }),
      ]) as []),
    ],
    [filters.irc_status, settings?.erc_name, t],
  );

  const currentYear = new Date().getFullYear();

  const registrationYears = Array.from(
    { length: currentYear - 2020 + 1 },
    (_, i) => {
      const year = (2020 + i).toString();
      return { value: year, label: year };
    },
  );

  // Fetch suggestions for autocomplete
  const { data: suggestionsData, isLoading } = useFetch<
    'get',
    IListReponse<IrcRegistry>
  >(`/irc/public/?search=${debouncedSearch}`, 'get', {});
  const suggestions =
    suggestionsData?.data?.results
      .map((inst) => inst.name)
      .filter((name): name is string => name !== undefined) ?? [];

  return (
    <>
      <List<IrcRegistry>
        containerProps={{
          p: rem(24),
        }}
        title={
          <Group gap="xs" align="center">
            <ThemeIcon variant="light" color="blue" size="lg" radius="md">
              <IconBuildingCommunity size={20} />
            </ThemeIcon>
            <Stack gap={0}>
              <Title c="black" order={5}>
                <Translation
                  tkey="exploreRegistry.ircRegistry.title"
                  options={{
                    NHRC: brandingData?.nhrc_name
                      ? brandingData?.nhrc_name
                      : 'NHRC',
                    ERB:
                      brandingData?.name_of_national_organization_governing_erc ||
                      'ERB',
                    IRC: settings?.erc_name,
                  }}
                />
              </Title>
              <Text size="xs" c="dimmed">
                Discover active and inactive institutional review committees and
                registration details
              </Text>
            </Stack>
          </Group>
        }
        noData={
          <NoData onResetFilters={hasActiveFilters ? handleReset : undefined} />
        }
        columns={columns as ColumnDef<IrcRegistry>[]}
        queryOptions={{ noAuth: true }}
        listHeader={
          <Group
            justify="space-between"
            align="center"
            pb={rem(10)}
            wrap="wrap"
          >
            <Tabs
              value={filters.irc_status}
              color="indigo"
              onChange={(value) =>
                setFilters({ irc_status: value || 'active' })
              }
            >
              <Tabs.List>
                <Tabs.Tab
                  value="active"
                  style={(theme) => ({
                    fontWeight: filters.irc_status === 'active' ? 500 : 400,
                    color:
                      filters.irc_status === 'active'
                        ? theme.black
                        : theme.colors.gray[6],
                  })}
                >
                  Active
                </Tabs.Tab>
                <Tabs.Tab
                  value="inactive"
                  style={(theme) => ({
                    fontWeight: filters.irc_status === 'inactive' ? 500 : 400,
                    color:
                      filters.irc_status === 'inactive'
                        ? theme.black
                        : theme.colors.gray[6],
                  })}
                >
                  Inactive
                </Tabs.Tab>
              </Tabs.List>
            </Tabs>
            <Group gap={rem(9)} wrap="wrap">
              <MultiSelectWithCheckbox
                checkboxProps={{
                  color: 'blue.5',
                }}
                c={theme.colors?.red?.[5]}
                leftSection={<IconFilter size={14} />}
                size="sm"
                data={registrationYears}
                placeholder="Registration Year"
                scrollAreaProps={{
                  scrollbars: 'y',
                  type: 'always',
                  scrollbarSize: rem(8),
                }}
                value={filters.year ? filters.year.split(',') : []}
                onChange={(value) => {
                  setFilters({ year: value.join(',') });
                }}
                classNames={{
                  inputField: 'w-[116px]',
                }}
                clearable
              />

              <Autocomplete
                data={search.trim().length > 0 ? suggestions : []}
                value={search}
                leftSection={
                  isLoading ? <Loader size="1rem" /> : <IconSearch size={18} />
                }
                onChange={(value) => {
                  setSearch(value);
                  setFilters({ search: value });
                }}
                placeholder="Search for committees..."
                styles={{
                  input: {
                    backgroundColor: theme.colors.gray[0],
                    border: 'none',
                    height: rem(42),
                  },
                }}
              />

              <RegistryExportButton
                exportUrl="/irc/public/export"
                searchParams={activeSearchParams}
                filename={`irc-registry-${new Date().toISOString().split('T')[0]}`}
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
        url="/irc/public/"
      />
    </>
  );
};

export default IrcRegistry;
