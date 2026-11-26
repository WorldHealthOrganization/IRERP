import {
  ASSIGNED_PROTOCOL_STATUS,
  ASSIGNED_PROTOCOL_TABS,
  PROTOCOL_STAGES,
  STUDY_DESIGN_TYPES,
  SUBMISSION_TYPE_OPTIONS,
} from '@/constants/protocols';
import { IListReponse } from '@/interface/api.interface';
import { IProtocolListItem } from '@/interface/protocol.interface';
import ClearFilterButton from '@components/ClearFilterButton';
import MultiSelectWithCheckbox from '@components/MultiSelectWithCheckbox';
import ProtocolTable from '@components/ProtocolTable';
import NoData from '@components/Table/NoData';
import useFetch from '@hooks/useFetch';
import useFilter from '@hooks/useFilter';
import {
  Alert,
  Autocomplete,
  Button,
  Container,
  Flex,
  Group,
  rem,
  Stack,
  Tabs,
  Text,
  Title,
  useMantineTheme,
} from '@mantine/core';
import { DatePickerInput } from '@mantine/dates';
import {
  IconCalendar,
  IconFilter,
  IconInfoCircle,
  IconSearch,
} from '@tabler/icons-react';
import { hasActiveFilters } from '@utils/activeFilters';
import { formatDateToApi, parseDate } from '@utils/date.utils';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import useAssignedProtocolTableColumns from './components/AssignedProtocolTableColumns';

// 'all' is the "All" tab: no status filter
type TAssignedStatusTab = ASSIGNED_PROTOCOL_STATUS | 'all';

interface ListProtocolTableProps {
  defaultQuery: {
    status?: TAssignedStatusTab;
    date_type?: string;
    query?: string;
    submission_from_date?: string;
    submission_to_date?: string;
    study_type?: string;
    stage?: PROTOCOL_STAGES[];
    submission_type?: string;
  };
}

const DEFAULT_TAB_KEY = 'assigned-protocols-assistant-default-tab';

export const ListProtocolTableHeader = ({
  defaultQuery,
}: ListProtocolTableProps) => {
  const { filters, setFilters } = useFilter({ defaultQuery });
  const theme = useMantineTheme();
  const [searchParams] = useSearchParams();
  const protocolData = useFetch<'get', IListReponse<IProtocolListItem>>(
    'protocols/about/assigned/',
    'get',
    { enabled: !!Object.keys(filters).length },
    searchParams.toString(),
  );
  // An assistant secretary's "All" tab lists every protocol of their IRC, so they
  // start on "In Progress" (their own assignments), once per session
  const listData = protocolData?.data?.data as
    { is_assistant_secretary?: boolean } | undefined;
  const isAssistantSecretary = !!listData?.is_assistant_secretary;
  useEffect(() => {
    if (
      !isAssistantSecretary ||
      filters.status !== ASSIGNED_PROTOCOL_TABS[0].path
    )
      return;
    try {
      if (sessionStorage.getItem(DEFAULT_TAB_KEY)) return;
      sessionStorage.setItem(DEFAULT_TAB_KEY, '1');
    } catch {
      // storage unavailable: still open on In Progress
    }
    setFilters({ status: ASSIGNED_PROTOCOL_STATUS.IN_PROGRESS });
  }, [isAssistantSecretary]);
  const protocolStages = Object.values(PROTOCOL_STAGES).map((stage) => ({
    label: normalizeSnakeCase(stage),
    value: stage,
  }));
  const protocolStudyDesignTypes = Object.values(STUDY_DESIGN_TYPES).map(
    (type) => ({
      label: normalizeSnakeCase(type),
      value: type,
    }),
  );
  const handleTabChange = (newStatus: TAssignedStatusTab) => {
    setFilters({
      status: newStatus,
      stage: undefined,
      date_type: '',
      submission_from_date: '',
      submission_to_date: '',
      study_type: '',
    });
  };

  const handleClearFilters = () => {
    setFilters({
      query: '',
      study_type: '',
      submission_type: '',
      stage: undefined,
      date_type: '',
      submission_from_date: '',
      submission_to_date: '',
    });
  };

  const showClearFilters = hasActiveFilters(
    filters as Record<string, unknown>,
    defaultQuery as Record<string, unknown>,
    ['status'],
  );

  return (
    <Stack>
      <Title order={6} c={'black'}>
        Assigned Protocols
      </Title>
      <Tabs defaultValue={filters.status} w="max-content">
        <Tabs.List>
          {ASSIGNED_PROTOCOL_TABS.map(({ path, label }) => (
            <Tabs.Tab
              value={path}
              classNames={{
                tab: `border-b-2 ${
                  filters.status === path
                    ? 'border-[var(--mantine-color-blue-6)] text-[var(--mantine-color-black)]'
                    : 'border-transparent'
                }`,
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
                    {protocolData?.data?.data?.count ?? 0}
                  </Button>
                )}
              </Group>
            </Tabs.Tab>
          ))}
        </Tabs.List>
      </Tabs>
      {isAssistantSecretary &&
        filters.status === ASSIGNED_PROTOCOL_TABS[0].path && (
          <Alert
            variant="light"
            color="blue"
            icon={<IconInfoCircle size={18} />}
            data-testid="assistant-all-tab-notice"
          >
            This tab lists all the protocols of your committee, whether or not
            you are assigned to them. Use In Progress and Review Completed for
            the protocols assigned to you.
          </Alert>
        )}
      <Flex justify="space-between">
        <Group
          style={{
            flex: 1,
            minWidth: 0,
            overflowX: 'auto',
            whiteSpace: 'nowrap',
          }}
        >
          <MultiSelectWithCheckbox
            checkboxProps={{
              color: 'blue.5',
            }}
            c={theme.colors?.red?.[5]}
            leftSection={<IconFilter size={14} />}
            size="xs"
            data={protocolStudyDesignTypes}
            placeholder="Protocol Type"
            classNames={{
              inputField: '!w-[92px]',
            }}
            value={filters.study_type ? filters.study_type.split(',') : []}
            onChange={(value) => {
              setFilters({ study_type: value.join(',') });
            }}
            clearable
          />
          <MultiSelectWithCheckbox
            w="fit-content"
            checkboxProps={{
              color: 'blue.5',
            }}
            c={theme.colors?.red?.[5]}
            leftSection={<IconFilter size={14} />}
            size="xs"
            data={SUBMISSION_TYPE_OPTIONS}
            placeholder="Submission Type"
            value={
              filters.submission_type ? filters.submission_type.split(',') : []
            }
            onChange={(value) => {
              setFilters({ submission_type: value.join(',') });
            }}
            clearable
          />
          <MultiSelectWithCheckbox
            checkboxProps={{
              color: 'blue.5',
            }}
            leftSection={<IconFilter size={14} />}
            size="xs"
            data={protocolStages}
            placeholder="Stage"
            // @ts-expect-error type issue fix later
            value={filters.stage ? filters.stage.split(',') : []}
            onChange={(value) => {
              // @ts-expect-error type issue fix later
              setFilters({ stage: value.join(',') });
            }}
            classNames={{
              inputField: '!w-[39px]',
            }}
            clearable
          />
          <DatePickerInput
            miw="15%"
            value={[
              parseDate(filters?.submission_from_date),
              parseDate(filters?.submission_to_date),
            ]}
            allowSingleDateInRange
            id="appointment-date"
            type="range"
            size="xs"
            valueFormat="DD MMM, YYYY"
            rightSection={null}
            clearable
            placeholder="Date Range"
            leftSection={<IconCalendar size={16} />}
            fz="xs"
            classNames={{
              input: 'text-ellipsis overflow-hidden line-clamp-1',
            }}
            onChange={(value) => {
              if (value && value.length === 2) {
                setFilters({
                  submission_from_date: formatDateToApi(value[0]) ?? '',
                  submission_to_date: formatDateToApi(value[1]) ?? '',
                });
              } else {
                setFilters({
                  submission_from_date: '',
                  submission_to_date: '',
                });
              }
            }}
          />
          {showClearFilters && (
            <ClearFilterButton onClick={handleClearFilters} size="xs" />
          )}
        </Group>

        <Autocomplete
          radius={theme.radius.md}
          w={rem(390)}
          size="xs"
          value={filters?.query || ''}
          onChange={(value) => setFilters({ query: value })}
          leftSection={<IconSearch size={16} />}
          placeholder="Search for protocols.."
          styles={{
            input: { backgroundColor: theme.colors.gray[0], border: 'none' },
          }}
        />
      </Flex>
    </Stack>
  );
};

export default function AssignedProtocols() {
  const defaultQuery: ListProtocolTableProps['defaultQuery'] = {
    status: ASSIGNED_PROTOCOL_TABS[0].path as TAssignedStatusTab,
  };
  const columns = useAssignedProtocolTableColumns();

  return (
    <Container
      size="xxxl"
      p="md"
      bg="white"
      c="dimmed"
      w="100%"
      style={{
        borderRadius: 'var(--mantine-radius-md)',
      }}
    >
      <ProtocolTable<IProtocolListItem>
        columns={columns}
        getUrl="protocols/about/assigned/"
        listHeader={<ListProtocolTableHeader defaultQuery={defaultQuery} />}
        noData={
          <NoData
            notFoundMessage="No protocols has been assigned yet."
            subDesc=" You will see protocols assigned to you here."
          />
        }
      />
    </Container>
  );
}
