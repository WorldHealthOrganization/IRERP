import { IListReponse } from '@/interface/api.interface';
import { IProtocolListItem } from '@/interface/protocol.interface';
import ClearFilterButton from '@components/ClearFilterButton';
import MultiSelectWithCheckbox from '@components/MultiSelectWithCheckbox';
import useFetch from '@hooks/useFetch';
import useFilter from '@hooks/useFilter';
import {
  Autocomplete,
  Button,
  Chip,
  Group,
  rem,
  ScrollArea,
  Stack,
  Tabs,
  Text,
  Title,
  useMantineTheme,
} from '@mantine/core';

import {
  PROTOCOL_STAGES,
  SUBMISSION_TYPE_OPTIONS,
} from '@/constants/protocols';
import { DatePickerInput } from '@mantine/dates';
import { IconCalendar, IconFilter, IconSearch } from '@tabler/icons-react';

import { useProvinceOptions } from '@/queries/provinceQuery';
import { hasActiveFilters } from '@utils/activeFilters';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import spreadOnCondition from '@utils/spreadOnCondition';
import dayjs from 'dayjs';
import { useParams, useSearchParams } from 'react-router-dom';
import { ListProtocolTableProps } from '..';
import AllProtocolTableFilters from './protocolTableFilters';
import { PROTOCOL_CLEAR_FILTERS } from './protocolTableFilters/constants/protocolFilter.constants';

export const ListProtocolTableHeader = ({
  defaultQuery,
  isSuperAdmin,
  filteredTabs,
  url,
}: ListProtocolTableProps) => {
  const { filters, setFilters } = useFilter({ defaultQuery });
  const { type } = useParams();
  const individualProtocol = type === 'me';
  const theme = useMantineTheme();
  const [searchParams] = useSearchParams();
  const protocolData = useFetch<
    'get',
    IListReponse<IProtocolListItem> & {
      data: {
        // Secretary / secretary admin / admin of the IRC only
        action_counts?: { mine: number; waiting: number };
      };
    }
  >(
    url,
    'get',
    { enabled: !!Object.keys(filters).length },
    searchParams.toString(),
  );

  const provinceOptions = useProvinceOptions();
  const actionCounts = protocolData?.data?.data?.action_counts;

  const handleClearFilters = () => {
    setFilters(PROTOCOL_CLEAR_FILTERS);
  };

  const showClearFilters = hasActiveFilters(
    filters as Record<string, unknown>,
    defaultQuery as unknown as Record<string, unknown>,
    ['status', 'stage', 'tab', 'irc', 'assigned_irc'],
  );

  const handleTabChange = (path: string) => {
    const baseFilters = {
      ...defaultQuery,
      ...spreadOnCondition(!isSuperAdmin && !individualProtocol, {
        assigned_irc: type,
      }),
      irc: '',
      tab: '',
      stage: '',
      province: '',
    };

    switch (path) {
      case 'resubmission_requested':
        setFilters({
          ...baseFilters,
          status: '',
          stage: 'pending_resubmission',
        });
        break;

      case 'shared':
        setFilters({
          ...baseFilters,
          status: '',
          tab: 'shared',
          assigned_irc: '',
          irc: type,
        });
        break;

      default:
        setFilters({
          ...baseFilters,
          status: path,
        });
        break;
    }
  };

  function checkActiveTab(path: string): boolean {
    switch (path) {
      case 'resubmission_requested':
        return filters.stage === 'pending_resubmission';
      case 'shared':
        return filters.tab === 'shared';
      default:
        return filters.status === path;
    }
  }

  const protocolStages = Object.values(PROTOCOL_STAGES).map((stage) => ({
    label: normalizeSnakeCase(stage),
    value: stage,
  }));

  return (
    <Stack>
      <Title order={6} c={'black'}>
        Protocols
      </Title>
      <ScrollArea
        type="hover"
        scrollbarSize={6}
        offsetScrollbars
        styles={{
          scrollbar: { marginBottom: rem(2) },
        }}
      >
        <Tabs defaultValue={filters.status} w="max-content">
          <Tabs.List>
            {filteredTabs.map(({ path, label }) => (
              <Tabs.Tab
                key={path}
                value={path}
                classNames={{
                  tab: `border-b-2 ${
                    checkActiveTab(path)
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
                  {checkActiveTab(path) && (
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
      </ScrollArea>
      <Stack>
        {isSuperAdmin && (
          <AllProtocolTableFilters defaultQuery={defaultQuery} />
        )}
        {!isSuperAdmin && (
          <Group gap="xs">
            {/* The secretary's to-do within the open tab; click again to show all */}
            {actionCounts && (
              <Group gap={6} data-testid="action-chips">
                <Chip
                  size="xs"
                  color="orange"
                  variant="light"
                  checked={filters.action === 'mine'}
                  onChange={(checked) =>
                    setFilters({ action: checked ? 'mine' : '' })
                  }
                >
                  Needs my action ({actionCounts.mine})
                </Chip>
                <Chip
                  size="xs"
                  variant="light"
                  checked={filters.action === 'waiting'}
                  onChange={(checked) =>
                    setFilters({ action: checked ? 'waiting' : '' })
                  }
                >
                  Waiting on others ({actionCounts.waiting})
                </Chip>
              </Group>
            )}
            <MultiSelectWithCheckbox
              w="fit-content"
              checkboxProps={{
                color: 'blue.5',
              }}
              c={theme.colors?.red?.[5]}
              leftSection={<IconFilter size={14} />}
              size="xs"
              data={[
                { value: 'observational', label: 'Observational' },
                { value: 'interventional', label: 'Interventional' },
              ]}
              placeholder="Study Type"
              classNames={{
                inputField: '!w-[92px]',
              }}
              value={filters.study_type ? filters.study_type.split(',') : []}
              onChange={(value) => {
                setFilters({ study_type: value.join(',') });
              }}
              clearable
            />
            {filters?.status === 'approved' && provinceOptions.length > 0 && (
              <MultiSelectWithCheckbox
                w="fit-content"
                checkboxProps={{
                  color: 'blue.5',
                }}
                c={theme.colors?.red?.[5]}
                leftSection={<IconFilter size={14} />}
                size="xs"
                data={provinceOptions}
                placeholder="Province"
                classNames={{
                  inputField: '!w-[92px]',
                }}
                value={filters.province ? filters.province.split(',') : []}
                onChange={(value) => {
                  setFilters({ province: value.join(',') });
                }}
                clearable
              />
            )}
            {(filters?.status === 'new_submission' ||
              filters?.status === 'under_review' ||
              filters?.status === 'in_progress') && (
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
                  filters.submission_type
                    ? filters.submission_type.split(',')
                    : []
                }
                onChange={(value) => {
                  setFilters({ submission_type: value.join(',') });
                }}
                clearable
              />
            )}

            {filters?.status === 'in_progress' && (
              <MultiSelectWithCheckbox
                w="fit-content"
                checkboxProps={{
                  color: 'blue.5',
                }}
                c={theme.colors?.red?.[5]}
                leftSection={<IconFilter size={14} />}
                size="xs"
                data={[
                  { value: 'draft', label: 'Draft' },
                  { value: 'under_review', label: 'Under Review' },
                  {
                    value: 'under_initial_screening',
                    label: 'Under Screening',
                  },
                ]}
                placeholder="Protocol Status"
                classNames={{
                  inputField: '!w-[92px]',
                }}
                value={
                  filters.protocol_status
                    ? filters.protocol_status.split(',')
                    : []
                }
                onChange={(value) => {
                  setFilters({ protocol_status: value.join(',') });
                }}
                clearable
              />
            )}
            {(filters?.status === 'in_progress' ||
              filters?.status === 'initial_screening' ||
              filters?.status === 'under_review') && (
              <MultiSelectWithCheckbox
                checkboxProps={{
                  color: 'blue.5',
                }}
                leftSection={<IconFilter size={14} />}
                size="xs"
                data={protocolStages}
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
            <DatePickerInput
              miw="10%"
              value={[
                filters?.submission_from_date
                  ? dayjs(filters.submission_from_date).isValid()
                    ? dayjs(filters.submission_from_date).toDate()
                    : null
                  : null,
                filters?.submission_to_date
                  ? dayjs(filters.submission_to_date).isValid()
                    ? dayjs(filters.submission_to_date).toDate()
                    : null
                  : null,
              ]}
              allowSingleDateInRange
              id="appointment-date"
              type="range"
              size="xs"
              valueFormat="DD MMM, YYYY"
              rightSection={null}
              clearable
              placeholder="Date Range"
              leftSection={<IconCalendar size={18} />}
              fz="xs"
              classNames={{
                input: 'text-ellipsis overflow-hidden line-clamp-1',
              }}
              onChange={(value) => {
                if (value && value.length === 2) {
                  const [start, end] = value;

                  const startDate = start
                    ? dayjs(start).format('YYYY-MM-DD')
                    : '';
                  const endDate = end ? dayjs(end).format('YYYY-MM-DD') : '';

                  setFilters({
                    submission_from_date: startDate,
                    submission_to_date: endDate,
                  });
                } else {
                  setFilters({
                    submission_from_date: '',
                    submission_to_date: '',
                  });
                }
              }}
            />
            {showClearFilters && !isSuperAdmin && (
              <ClearFilterButton onClick={handleClearFilters} size="xs" />
            )}
          </Group>
        )}

        <Autocomplete
          radius={theme.radius.md}
          w={rem(330)}
          value={filters?.pi || ''}
          onChange={(value) => setFilters({ pi: value })}
          leftSection={<IconSearch size={16} />}
          placeholder="Search for protocols.."
          size="xs"
          styles={{
            input: {
              backgroundColor: theme.colors.gray[0],
              border: 'none',
            },
          }}
        />
      </Stack>
    </Stack>
  );
};
