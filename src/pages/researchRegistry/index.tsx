import { STUDY_DESIGN_TYPES } from '@/constants/protocols';
import { IProtocolListItem } from '@/interface/protocol.interface';
import List from '@components/List';
import NoData from '@components/Table/NoData';
import useFilter from '@hooks/useFilter';
import { Flex, Paper, Stack, Title } from '@mantine/core';
import { hasActiveFilters } from '@utils/activeFilters';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { useNavigate, useSearchParams } from 'react-router-dom';
import ExportButton from './components/ExportButton';
import type { ResearchRegistryFilters as FilterValues } from './components/ResearchRegistryFilters';
import ResearchRegistryFilters from './components/ResearchRegistryFilters';
import SummaryStats from './components/SummaryStats';
import researchRegistryColumns from './researchRegistryColumns';

const FILTER_STORAGE_KEY = 'research-registry-filters';

export default function ResearchRegistryPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const defaultQuery: FilterValues = {
    registry_search: '',
    study_type: '',
    is_clinical_trial: searchParams.get('is_clinical_trial') ?? '',
    status: '',
  };
  const { filters, setFilters } = useFilter<FilterValues>({ defaultQuery });

  const handleClearFilters = () => {
    setFilters({
      registry_search: '',
      study_type: '',
      submission_from_date: '',
      submission_to_date: '',
      approved_from_date: '',
      approved_to_date: '',
      research_start_from_date: '',
      research_start_to_date: '',
    });
  };

  const showClearFilters = hasActiveFilters(
    filters as Record<string, unknown>,
    defaultQuery as Record<string, unknown>,
    ['status', 'is_clinical_trial'],
  );

  const protocolStudyDesignTypes = Object.values(STUDY_DESIGN_TYPES).map(
    (type) => ({
      label: normalizeSnakeCase(type),
      value: type,
    }),
  );

  const handleNavigateToDetail = (id: string) => {
    const currentParams = searchParams.toString();
    if (currentParams) {
      sessionStorage.setItem(FILTER_STORAGE_KEY, currentParams);
    }
    navigate(`/research-registry/${id}`);
  };

  const columns = researchRegistryColumns({
    onNavigateToDetail: handleNavigateToDetail,
  });

  const activeSearchParams = searchParams.toString();

  return (
    <Paper bg="white" radius="lg" p={24}>
      <Stack px="md">
        <Flex justify="space-between" align="center">
          <Title order={5}>Research Registry</Title>
          <ExportButton searchParams={activeSearchParams} />
        </Flex>
        <SummaryStats searchParams={activeSearchParams} />
      </Stack>

      <List<IProtocolListItem>
        url="/protocols/about/public"
        queryOptions={{ noAuth: true }}
        noData={<NoData notFoundMessage="No Matching Research Found" />}
        columns={columns}
        listHeader={
          <ResearchRegistryFilters
            filters={filters}
            setFilters={setFilters}
            protocolStudyDesignTypes={protocolStudyDesignTypes}
            onClearFilters={handleClearFilters}
            showClearFilters={showClearFilters}
          />
        }
      />
    </Paper>
  );
}
