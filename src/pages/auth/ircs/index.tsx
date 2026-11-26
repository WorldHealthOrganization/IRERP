import { formatInstitutionName } from '@utils/irc.utils';
import NoDataImage from '@/assets/no-data.png';
import { IListReponse } from '@/interface/api.interface';
import { IRC } from '@/interface/irc.interface';
import { AUTH_IRC_REGISTER_REVIEW_ROUTE_WITH_TYPE } from '@/route-names';
import { Institute } from '@/validations/institutes.validation';
import { IRCListItem } from '@/validations/irc.validation';
import { ExpandableText } from '@components/ExpandableText';
import ClearFilterButton from '@components/ClearFilterButton';
import List from '@components/List';
import MultiSelectWithCheckbox from '@components/MultiSelectWithCheckbox';
import NoData from '@components/Table/NoData';
import Translation from '@components/Translation';
import { usePlatformSettings } from '@hooks/useAppSettings';
import useFetch from '@hooks/useFetch';
import useFilter from '@hooks/useFilter';
import useTranslation from '@hooks/useTranslation';
import {
  Autocomplete,
  Badge,
  Button,
  Container,
  Flex,
  Group,
  rem,
  SegmentedControl,
  Stack,
  Tabs,
  Text,
  Title,
  useMantineTheme,
} from '@mantine/core';
import {
  IconAlertCircle,
  IconFilter,
  IconRosetteDiscountCheck,
  IconSearch,
} from '@tabler/icons-react';
import { createColumnHelper } from '@tanstack/react-table';
import { hasActiveFilters } from '@utils/activeFilters';
import { createRoutePath } from '@utils/route.utils';
import spreadOnCondition from '@utils/spreadOnCondition';
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import IrcTableActions from './Components/IrcTableActions';

const colHelper = createColumnHelper<IRCListItem>();

interface ListHeaderProps {
  defaultQuery: {
    status?: string;
    action?: string;
    request_type?: string;
    is_compliant?: string;
    stage?: string;
    query?: string;
  };
}

function ListHeaderComponent({ defaultQuery }: ListHeaderProps) {
  const { t } = useTranslation();

  const [searchParams] = useSearchParams();
  const { filters, setFilters } = useFilter({ defaultQuery });
  const { settings } = usePlatformSettings();
  const theme = useMantineTheme();
  const [search, setSearch] = useState('');
  const ircData = useFetch<'get', IListReponse<IRC>>(
    '/irc',
    'get',
    {},
    searchParams.toString(),
  );

  const institute_data = useFetch<'get', IListReponse<Institute>>(
    '/institutions',
    'get',
  );

  const filterTabs = [{ path: 'all', label: 'All' }, ...__IRC_STATUS__];

  const suggestions: string[] = useMemo(() => {
    const ircNames =
      ircData?.data?.data?.results
        ?.map((irc) => irc.name)
        .filter((name): name is string => !!name) ?? [];

    const instituteNames =
      institute_data.data?.data.results
        ?.map((inst) => inst.name)
        .filter((name): name is string => !!name) ?? [];

    // Combine and remove duplicates
    return Array.from(new Set([...ircNames, ...instituteNames]));
  }, [ircData?.data?.data?.results, institute_data.data?.data.results]);

  const handleTabChange = (newStatus: string) => {
    setFilters({
      status: newStatus,
      action: '',
      request_type: '',
      stage: '',
      is_compliant: '',
      offset: 0,
      limit: 20,
    });
  };

  const handleClearFilters = () => {
    setSearch('');
    setFilters({
      query: '',
      action: '',
      request_type: '',
      stage: '',
      is_compliant: '',
    });
  };

  const showClearFilters = hasActiveFilters(
    filters as Record<string, unknown>,
    defaultQuery as Record<string, unknown>,
    ['status'],
  );

  return (
    <Stack mb="sm">
      <Title order={6} c={'black'}>
        <Translation
          tkey="allIrcs.title"
          options={{
            IRC: settings?.erc_name,
          }}
        />
      </Title>
      <Tabs defaultValue={filters.status} w="max-content">
        <Tabs.List>
          {filterTabs.map(({ path, label }) => (
            <Tabs.Tab
              key={path}
              value={path}
              classNames={{
                tab:
                  filters.status === path
                    ? 'border-[var(--mantine-color-blue-6)] text-[var(--mantine-color-black)] '
                    : '',
              }}
              onClick={() => handleTabChange(path)}
            >
              <Group gap="xs" justify="flex-start">
                <Text size="body_s" fw="medium">
                  {label}
                </Text>
                {filters.status === path && (
                  <Button
                    size="compact-xs"
                    display="inline"
                    variant="light"
                    radius="xs"
                    fz="caption_l"
                  >
                    {ircData?.data?.data?.count ?? 0}
                  </Button>
                )}
              </Group>
            </Tabs.Tab>
          ))}
        </Tabs.List>
      </Tabs>
      <Flex justify="space-between">
        <Group
          style={{
            flex: 1,
            minWidth: 0,
            overflowX: 'auto',
            whiteSpace: 'nowrap',
          }}
        >
          {filters.status === __IRC_STATUS__[0].path && (
            <SegmentedControl
              defaultValue=""
              size="xs"
              classNames={{
                control: '!p-1 before:hidden',
                root: '!rounded-[var(--mantine-radius-md)] !border-transparent',
                indicator: '!rounded-[var(--mantine-radius-md)]',
                innerLabel: '!p-2',
              }}
              data={[
                {
                  label: `All${filters.action === 'all' ? ` (${ircData?.data?.data?.count ?? 0})` : ''}`,
                  value: 'all',
                },
                {
                  label: `My Actions${filters.action === 'ours' ? ` (${ircData?.data?.data?.count ?? 0})` : ''}`,
                  value: 'ours',
                },
                {
                  label: `Other's actions${filters.action === 'others' ? ` (${ircData?.data?.data?.count ?? 0})` : ''}`,
                  value: 'others',
                },
              ]}
              value={filters.action}
              onChange={(value: string) => setFilters({ action: value })}
            />
          )}

          {filters.status === __IRC_STATUS__[0].path && (
            <MultiSelectWithCheckbox
              checkboxProps={{
                color: 'blue.5',
              }}
              c={theme.colors?.red?.[5]}
              leftSection={<IconFilter size={14} />}
              size="xs"
              data={[
                { value: 'new_registration', label: 'New Registration' },
                { value: 'onboarding', label: 'Onboarding' },
                { value: 'renewal', label: 'Renewal' },
              ]}
              placeholder="Request Type"
              value={
                filters.request_type ? filters.request_type.split(',') : []
              }
              classNames={{
                inputField: '!w-[92px]',
              }}
              onChange={(value) => {
                setFilters({ request_type: value.join(',') });
              }}
              clearable
            />
          )}

          {filters.status === __IRC_STATUS__[0].path && (
            <MultiSelectWithCheckbox
              checkboxProps={{
                color: 'blue.5',
              }}
              leftSection={<IconFilter size={14} />}
              size="xs"
              data={[
                { value: 'initial_submission', label: 'Initial Submission' },
                { value: 'revised_submission', label: 'Revised Submission' },
                {
                  value: 'pending_resubmission',
                  label: 'Pending Resubmission',
                },
              ]}
              placeholder="Stage"
              value={filters.stage ? filters.stage.split(',') : []}
              onChange={(value) => {
                setFilters({ stage: value.join(',') });
              }}
              classNames={{
                inputField: '!w-[39px]',
              }}
              clearable
            />
          )}
          {filters.status === __IRC_STATUS__[0].path && (
            <MultiSelectWithCheckbox
              checkboxProps={{
                color: 'blue.5',
              }}
              c={theme.colors?.red?.[5]}
              leftSection={<IconFilter size={14} />}
              size="xs"
              data={[
                { value: 'true', label: 'Compliant' },
                { value: 'false', label: 'Non-compliant' },
              ]}
              placeholder="Compliancy"
              onChange={(value) => {
                // @ts-expect-error fix later
                setFilters({ is_compliant: value });
              }}
              value={
                filters.is_compliant ? filters.is_compliant.split(',') : []
              }
              classNames={{
                inputField: '!w-20',
              }}
              clearable
            />
          )}

          {filters.status === __IRC_STATUS__[1].path && (
            <MultiSelectWithCheckbox
              checkboxProps={{
                color: 'blue.5',
              }}
              c={theme.colors?.red?.[5]}
              leftSection={<IconFilter size={14} />}
              size="xs"
              data={[
                { value: 'true', label: 'Compliant' },
                { value: 'false', label: 'Non-compliant' },
              ]}
              placeholder="Compliancy"
              onChange={(value) => {
                // @ts-expect-error fix later
                setFilters({ is_compliant: value });
              }}
              value={
                filters.is_compliant ? filters.is_compliant.split(',') : []
              }
              classNames={{
                inputField: 'w-11',
              }}
              clearable
            />
          )}
          {showClearFilters && (
            <ClearFilterButton onClick={handleClearFilters} size="xs" />
          )}
        </Group>

        <Autocomplete
          radius={theme.radius.md}
          w={rem(390)}
          size="xs"
          data={search.trim().length > 0 ? suggestions : []}
          value={search || filters.query || ''}
          leftSection={<IconSearch size={16} />}
          onChange={(value) => {
            setSearch(value);
            setFilters({ query: value });
          }}
          placeholder={
            settings?.erc_name
              ? t('allIrcs.inputs.placeholder', {
                  IRC: settings?.erc_name,
                })
              : t('allIrcs.inputs.placeholder', { IRC: 'IRC' })
          }
          styles={{
            input: { backgroundColor: theme.colors.gray[0], border: 'none' },
          }}
        />
      </Flex>
    </Stack>
  );
}

export default function AllIRCs() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const { settings } = usePlatformSettings();
  const navigate = useNavigate();
  const defaultQuery = {
    status: searchParams.get('status') || 'all',
    action: searchParams.get('action') || '',
    request_type: searchParams.get('request_type') || '',
    is_compliant:
      searchParams.get('is_compliant') === 'true'
        ? true
        : searchParams.get('is_compliant') === 'false'
          ? false
          : '',
    stage: searchParams.get('stage') || '',
    name: searchParams.get('name') || '',
  };
  useFilter({ defaultQuery });

  function requestTypeColor(requestType: string) {
    switch (requestType?.toLowerCase()) {
      case 'new registration':
        return 'blue.10';
      case 'onboarding':
        return 'purple.10';
      case 'renewal':
        return 'green.10';
      default:
        return 'gray';
    }
  }

  const columns = useMemo(
    () => [
      colHelper.accessor('name', {
        header: settings?.erc_name
          ? t('allIrcs.header', {
              IRC: settings?.erc_name,
            })
          : t('allIrcs.header', { IRC: 'IRC' }),
        enableSorting: true,
        // Named so it reads as a component: flexRender renders it as one
        cell: function IrcNameCell({ row }) {
          const irc = useFetch<'post', IListReponse<IRC>>(
            `irc/${row.original.id}/accessed`,
            'post',
          );
          const { filters } = useFilter({});
          return (
            <Text
              fz="caption_l"
              style={{ cursor: 'pointer' }}
              onClick={() => {
                irc.mutate({});
                navigate(
                  createRoutePath(
                    {
                      id: String(row.original.id),
                      type: 'summary',
                    },
                    AUTH_IRC_REGISTER_REVIEW_ROUTE_WITH_TYPE,
                  ),
                  {
                    state: { allIrcFilters: filters },
                  },
                );
              }}
            >
              <ExpandableText
                text={row.original?.name || ''}
                characterLimit={50}
                width={270}
                textProps={{ c: 'blue.6', fw: 400 }}
              />
            </Text>
          );
        },
      }),
      colHelper.accessor('institution_name', {
        header: 'Institute',
        enableSorting: true,
        cell: ({ row }) =>
          formatInstitutionName(
            row.original.institution_name,
            row.original.institution_district,
          ) || '-',
      }),
      ...(spreadOnCondition(searchParams.get('status') === 'pending_approval', [
        colHelper.accessor('request_type', {
          header: 'Request Type',
          enableSorting: true,
          cell: ({ row }) => (
            <Badge
              size="sm"
              variant="light"
              color={requestTypeColor(row.original?.request_type)}
            >
              {row.original?.request_type}
            </Badge>
          ),
        }),
      ]) as []),
      ...(spreadOnCondition(searchParams.get('status') === 'pending_approval', [
        colHelper.accessor('expedited', {
          header: 'Expedited',
          enableSorting: true,
          cell: ({ row }) => (row.original.expedited ? 'Yes' : '-'),
        }),
      ]) as []),

      ...(spreadOnCondition(searchParams.get('status') === 'pending_approval', [
        colHelper.accessor('stage', {
          header: 'Stage',
          enableSorting: true,
        }),
      ]) as []),

      ...(spreadOnCondition(
        ['pending_approval', 'active'].includes(
          searchParams.get('status') ?? '',
        ),
        [
          colHelper.accessor('marked_for_physical_visit', {
            header: 'Physical Visit',
            enableSorting: true,
            cell: ({ row }) =>
              row.original.marked_for_physical_visit ? 'Yes' : '-',
          }),
        ],
      ) as []),

      colHelper.accessor('submission_date', {
        header: 'Submission Date',
        enableSorting: true,
      }),

      ...(spreadOnCondition(searchParams.get('status') === 'inactive', [
        colHelper.accessor('deactivated_date', {
          header: 'Inactivation Date',
          enableSorting: true,
        }),
      ]) as []),

      ...(spreadOnCondition(searchParams.get('status') === 'rejected', [
        colHelper.accessor('rejected_date', {
          header: 'Rejection Date',
          enableSorting: true,
        }),
      ]) as []),

      ...(spreadOnCondition(
        ['pending_approval', 'active'].includes(
          searchParams.get('status') ?? '',
        ),
        [
          colHelper.accessor('irc_member_count', {
            header: 'Members',
            enableSorting: true,
          }),
        ],
      ) as []),
      ...(spreadOnCondition(
        ['pending_approval', 'active'].includes(
          searchParams.get('status') ?? '',
        ),
        [
          colHelper.accessor('is_compliant', {
            header: 'Compliancy',
            enableSorting: true,
            cell: ({ row }) =>
              row.original.is_compliant ? (
                <span className="bg-[#d1fae4] rounded-lg text-xs pr-2 py-0.5  text-[#166e3f] w-fit capitalize flex items-center">
                  <IconRosetteDiscountCheck className="h-4" /> Compliant
                </span>
              ) : (
                <span className="bg-[#fce5e4] text-[#9a1c13] text-xs rounded-lg py-0.5 pr-2 w-[119px] capitalize flex items-center">
                  <IconAlertCircle className="h-4" /> Non-Compliant
                </span>
              ),
          }),
        ],
      ) as []),
      colHelper.display({
        id: 'actions',
        header: '',
        cell: ({ row: { original } }) => {
          return <IrcTableActions irc={original} />;
        },
      }),
    ],
    [searchParams.get('status'), navigate, t],
  );

  return (
    <Container
      size="xxxl"
      p="md"
      bg="white"
      c={'dimmed'}
      w="100%"
      style={{
        borderRadius: 'var(--mantine-radius-md)',
      }}
    >
      <Stack gap={rem(24)} p={0}>
        <List<IRCListItem>
          noData={
            <NoData
              notFoundMessage={
                <Translation
                  tkey="noData.message"
                  options={{
                    IRC: settings?.erc_name,
                  }}
                />
              }
              searchOption={
                <Translation
                  tkey="noData.searchMessage"
                  options={{
                    IRC: settings?.erc_name,
                  }}
                />
              }
              image={NoDataImage}
            />
          }
          url="/irc"
          columns={columns}
          // @ts-expect-error fix later
          listHeader={<ListHeaderComponent defaultQuery={defaultQuery} />}
          filterOptions={{
            defaultQuery: { status: 'all' },
          }}
        />
      </Stack>
    </Container>
  );
}
