import { IListReponse } from '@/interface/api.interface';
import { DropdownType } from '@/interface/dropdown.interface';
import useDropdownOptions from '@hooks/useDropdownOptions';
import cax from '@libs/cax';
import { queryOptions, useQuery, UseQueryOptions } from '@tanstack/react-query';
import { generateDistinctColors } from '@utils/colors.utils';
import { useState } from 'react';

/**
 *
 * RESEARCH DOMAIN TREND
 *
 */

export type ResearchDomainTrend = { year: string } & {
  [key: string]: number;
};

interface ResearchDomainTrendOptions extends Partial<
  UseQueryOptions<
    IListReponse<ResearchDomainTrend>,
    IListReponse<ResearchDomainTrend>
  >
> {
  query?: string;
}

export const researchDomainTrendOptions = (
  options?: ResearchDomainTrendOptions,
) => {
  return queryOptions({
    ...options,
    queryKey: ['researchDomainTrend', options?.query],
    queryFn: async (): Promise<IListReponse<ResearchDomainTrend>> => {
      const response = await cax().get(
        `/reports/research-domain-trends/${options?.query ? options.query : ''}`,
      );
      return response.data;
    },
  });
};

export const useResearchDomainTrend = (
  options?: ResearchDomainTrendOptions,
) => {
  const [domainOptions] = useDropdownOptions({
    type: DropdownType.RESEARCH_DOMAIN,
  });

  const colors = generateDistinctColors(domainOptions?.length);
  const domainSeries = domainOptions?.map((opt, i) => ({
    name: opt.label,
    color: colors[i],
  }));

  const queryResults = useQuery(researchDomainTrendOptions(options));

  return [domainSeries, queryResults] as const;
};

/**
 *
 * STUDENT RESEARCH GROWTH
 *
 */

export type StudentResearchGrowth = { year: string } & {
  student_research: number;
  non_student_research: number;
};

interface StudentResearchGrowthOptions extends Partial<
  UseQueryOptions<
    IListReponse<StudentResearchGrowth>,
    IListReponse<StudentResearchGrowth>
  >
> {
  query?: string;
}

export const studentResearchGrowthOptions = (
  options?: StudentResearchGrowthOptions,
) => {
  return queryOptions({
    ...options,
    queryKey: ['studentResearchGrowth', options?.query],
    queryFn: async (): Promise<IListReponse<StudentResearchGrowth>> => {
      const response = await cax().get(
        `/reports/student-research-trends/${options?.query ? options.query : ''}`,
      );
      return response.data;
    },
  });
};

export const useStudentResearchGrowth = (
  options?: StudentResearchGrowthOptions,
) => {
  const colors = generateDistinctColors(4);
  const studentResearchSeries = [
    {
      name: 'student_research',
      label: 'Student Research',
      color: colors[0],
    },
    {
      name: 'non_student_research',
      label: 'Non Student Research',
      color: colors[3],
    },
  ];

  const queryResults = useQuery(studentResearchGrowthOptions(options));

  return [studentResearchSeries, queryResults] as const;
};

/**
 *
 * Collaboration Trends
 *
 */

export type CollaborationTrend = { year: string } & {
  domestic: number;
  international: number;
};

interface CollaborationTrendOptions extends Partial<
  UseQueryOptions<
    IListReponse<CollaborationTrend>,
    IListReponse<CollaborationTrend>
  >
> {
  query?: string;
}

export const collaborationTrendOptions = (
  options?: CollaborationTrendOptions,
) => {
  return queryOptions({
    ...options,
    queryKey: ['collaborationTrend', options?.query],
    queryFn: async (): Promise<IListReponse<CollaborationTrend>> => {
      const response = await cax().get(
        `/reports/collaboration-type-trends/${options?.query ? options.query : ''}`,
      );
      return response.data;
    },
  });
};

export const useCollaborationTrend = (options: CollaborationTrendOptions) => {
  const colors = generateDistinctColors(3);
  const collaborationSeries = [
    {
      name: 'domestic',
      label: 'Domestic',
      color: colors[0],
    },
    {
      name: 'international',
      label: 'International',
      color: colors[2],
    },
  ];

  const queryResults = useQuery(collaborationTrendOptions(options));

  return [collaborationSeries, queryResults] as const;
};

/**
 *
 * RESEARCH AREA TREND
 *
 */

export type ResearchAreaTrend = { year: string } & {
  [key: string]: number;
};

interface ResearchAreaTrendOptions extends Partial<
  UseQueryOptions<
    IListReponse<ResearchAreaTrend>,
    IListReponse<ResearchAreaTrend>
  >
> {
  query?: string;
}

export const researchAreaTrendOptions = (
  options?: ResearchAreaTrendOptions,
) => {
  return queryOptions({
    ...options,
    queryKey: ['researchAreaTrend', options?.query],
    queryFn: async (): Promise<IListReponse<ResearchAreaTrend>> => {
      const response = await cax().get(
        `/reports/research-area-trends/${options?.query ? options.query : ''}`,
      );
      return response.data;
    },
  });
};

export const useResearchAreaTrend = (options?: ResearchAreaTrendOptions) => {
  const [areaOptions] = useDropdownOptions({
    type: DropdownType.RESEARCH_AREA,
  });

  const colors = generateDistinctColors(areaOptions?.length || 0);
  const areaSeries = areaOptions?.map((opt, i) => ({
    name: opt.label,
    color: colors[i],
  }));

  const [selectedFilters, setSelectedFilters] = useState<string[]>(
    areaOptions?.slice(0, 5).map((opt) => opt.label) || [],
  );

  const filterOptions =
    areaOptions?.map((opt) => ({
      value: opt.label,
      label: opt.label,
    })) || [];

  const filteredSeries =
    areaSeries?.filter((s) => selectedFilters.includes(s.name)) || [];

  const queryResults = useQuery(researchAreaTrendOptions(options));
  return {
    series: filteredSeries,
    data: queryResults?.data?.data?.results || [],
    filterOptions,
    onFilterChange: setSelectedFilters,
    selectedFilters,
  };
};
