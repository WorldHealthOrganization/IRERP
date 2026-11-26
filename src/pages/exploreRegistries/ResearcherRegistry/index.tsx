import { IListReponse } from '@/interface/api.interface';
import { TechExpertise } from '@/validations/expertise.validations';
import { ResearcherRegistry } from '@/validations/researcher.validation';
import ExpandableText from '@components/ExpandableText/expandableText';
import RegistryExportButton from '@components/ExportButton';
import List from '@components/List';
import { SearchInput } from '@components/SearchInput';
import Translation from '@components/Translation';
import useFetch from '@hooks/useFetch';
import useFilter from '@hooks/useFilter';
import {
  Anchor,
  Avatar,
  Button,
  Group,
  Paper,
  rem,
  Select,
  Stack,
  Text,
  ThemeIcon,
  Title,
  Tooltip,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import {
  IconAward,
  IconBuildingBank,
  IconFilterOff,
  IconMail,
  IconUserSearch,
} from '@tabler/icons-react';
import { ColumnDef, createColumnHelper } from '@tanstack/react-table';
import { formatInstitutionName } from '@utils/irc.utils';
import { prettyJoin } from '@utils/stringUtils';
import { useSearchParams } from 'react-router-dom';
import ExpandableBadges from '../component/ExpandableBadge';
import NoData from './components/nodata';
import ResearcherResearchModal from './components/researcherResearchModal';
import SummaryStats from './components/SummaryStats';

const ResearchersRegistry = () => {
  const colHelper = createColumnHelper<ResearcherRegistry>();
  const { filters, setFilters, resetFilters } = useFilter({
    defaultQuery: {
      query: '',
      full_name: '',
      irc_status: '',
      institutions: '',
      technical_expertise: '',
    },
  });
  const [searchParams] = useSearchParams();
  const activeSearchParams = searchParams.toString();

  const hasActiveFilters = Boolean(
    filters.query || filters.institutions || filters.technical_expertise,
  );

  const columns = [
    colHelper.accessor('fullname', {
      id: 'full_name',
      header: 'Full Name',
      enableSorting: true,
      cell: ({ row }) => {
        const firstname = row.original.first_name;
        const middlename = row.original.middle_name;
        const lastname = row.original.last_name;
        const fullNameStr =
          prettyJoin(firstname, middlename, lastname) ||
          row.original.fullname ||
          'Unnamed Researcher';
        const email = row.original.email;

        const openResearcherModal = () => {
          modals.open({
            modalId: 'researcherResearchModal',
            size: 'xl',
            centered: true,
            withCloseButton: false,
            children: <ResearcherResearchModal researcher={row.original} />,
          });
        };

        return (
          <Group
            gap="xs"
            wrap="nowrap"
            align="center"
            onClick={openResearcherModal}
            style={{ cursor: 'pointer' }}
          >
            <Avatar
              color="blue"
              radius="xl"
              size="md"
              variant="light"
              name={fullNameStr}
            />
            <Stack gap={rem(1)}>
              <ExpandableText
                text={fullNameStr}
                characterLimit={30}
                width={200}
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
    }),

    colHelper.accessor('institutions', {
      header: 'Institutions (Affiliations)',
      enableSorting: true,
      cell: ({ row }) => {
        const instList = (row.original.institutions || []).map((inst, idx) => ({
          id: inst.institution_id || idx,
          name: formatInstitutionName(
            inst.institution_name,
            inst.institution_city,
          ),
        }));

        if (instList.length === 0) {
          return (
            <Text c="dimmed" size="sm">
              No Institution
            </Text>
          );
        }

        return (
          <ExpandableBadges
            items={instList}
            maxVisible={2}
            maxWidth={rem(320)}
          />
        );
      },
    }),

    colHelper.accessor('technical_expertise', {
      header: 'Technical Expertise',
      enableSorting: true,
      cell: ({ row }) => {
        const expertiseList: { id?: number; name?: string }[] =
          row.original.technical_expertise || [];

        if (expertiseList.length === 0) {
          return (
            <Text c="dimmed" size="sm">
              -
            </Text>
          );
        }

        return (
          <ExpandableBadges
            items={expertiseList}
            maxVisible={2}
            maxWidth={rem(350)}
          />
        );
      },
    }),

    colHelper.accessor('email', {
      id: 'contact',
      header: 'Contact',
      enableSorting: false,
      cell: ({ row }) => {
        const email = row.original.email;
        if (!email) {
          return (
            <Text c="dimmed" size="sm">
              -
            </Text>
          );
        }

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

  const institutionsQuery = useFetch<
    'get',
    IListReponse<{ id: ID; name: string; district?: string | null }>
  >(`/institutions/dropdown/`, 'get', {}, 'limit=all');
  const institutionOptions =
    institutionsQuery?.data?.data?.results?.map((item) => ({
      value: String(item.id),
      label: formatInstitutionName(item.name, item.district),
    })) ?? [];

  const technicalExpertiseData = useFetch<'get', IListReponse<TechExpertise>>(
    `/technical-expertises/`,
    'get',
    {},
    'limit=all',
  );

  return (
    <>
      <Paper bg="white" radius="lg">
        <Stack gap={rem(24)} p={rem(24)}>
          <SummaryStats />
          <List<ResearcherRegistry>
            url="/profiles/public/"
            title={
              <Group gap="xs" align="center">
                <ThemeIcon variant="light" color="blue" size="lg" radius="md">
                  <IconUserSearch size={20} />
                </ThemeIcon>
                <Stack gap={0}>
                  <Title order={5} c="black">
                    <Translation tkey="exploreRegistry.researcherRegistry.title" />
                  </Title>
                  <Text size="xs" c="dimmed">
                    Explore registered researchers, institution affiliations,
                    and technical expertise
                  </Text>
                </Stack>
              </Group>
            }
            noData={
              <NoData
                onResetFilters={hasActiveFilters ? resetFilters : undefined}
              />
            }
            columns={columns as ColumnDef<ResearcherRegistry>[]}
            queryOptions={{ noAuth: true }}
            listHeader={
              <Group justify="space-between" align="center" mb="md" wrap="wrap">
                <SearchInput
                  value={filters.query || ''}
                  onChange={(value) => setFilters({ query: value })}
                  placeholder="Search for researchers..."
                  styles={{
                    input: {
                      height: rem(42),
                    },
                  }}
                />
                <Group gap={rem(9)} wrap="wrap" align="center">
                  <Select
                    leftSection={<IconBuildingBank size={16} />}
                    size="sm"
                    maw={rem(320)}
                    placeholder="Filter by Institution"
                    data={institutionOptions}
                    searchable
                    nothingFoundMessage="No institutions found"
                    scrollAreaProps={{
                      scrollbars: 'y',
                      type: 'always',
                      scrollbarSize: rem(8),
                    }}
                    value={filters.institutions || null}
                    onChange={(value) => {
                      setFilters({
                        institutions: value || '',
                      });
                    }}
                    clearable
                  />
                  <Select
                    leftSection={<IconAward size={16} />}
                    size="sm"
                    w={rem(240)}
                    clearable
                    searchable
                    nothingFoundMessage="No expertise found"
                    placeholder="Technical Expertise"
                    data={
                      technicalExpertiseData?.data?.data?.results?.map(
                        (item) => ({
                          value: String(item.id),
                          label: item.name,
                        }),
                      ) ?? []
                    }
                    scrollAreaProps={{
                      scrollbars: 'y',
                      type: 'always',
                      scrollbarSize: rem(8),
                    }}
                    value={filters.technical_expertise || null}
                    onChange={(value) => {
                      setFilters({ technical_expertise: value || '' });
                    }}
                  />
                  <RegistryExportButton
                    exportUrl="/profiles/public/export"
                    searchParams={activeSearchParams}
                    filename={`researchers-registry-${new Date().toISOString().split('T')[0]}`}
                  />
                  {hasActiveFilters && (
                    <Button
                      variant="subtle"
                      color="gray"
                      size="sm"
                      leftSection={<IconFilterOff size={14} />}
                      onClick={resetFilters}
                    >
                      Reset
                    </Button>
                  )}
                </Group>
              </Group>
            }
          />
        </Stack>
      </Paper>
    </>
  );
};

export default ResearchersRegistry;
