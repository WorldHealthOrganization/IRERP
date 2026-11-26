import { IResponse } from '@/interface/api.interface';
import cax from '@libs/cax';
import {
  queryOptions,
  useQuery,
  UseQueryOptions,
  UseQueryResult,
} from '@tanstack/react-query';
import { generateDistinctColors } from '@utils/colors.utils';

/**
 *
 * Demographics Stats
 *
 */
export type ResearcherStatsData = {
  total_researchers: number;
  male_researchers: number;
  female_researchers: number;
  student_researchers: number;
  clinical_trial_researcher_percentage: number;
};

export type ResearcherStatsOptions = Partial<
  UseQueryOptions<
    IResponse<ResearcherStatsData>,
    IResponse<ResearcherStatsData>
  >
> & { query?: string };

export const researcherStatsOptions = (options?: ResearcherStatsOptions) =>
  queryOptions({
    ...options,
    queryKey: ['demographicsStats', options?.query],
    queryFn: async () => {
      const response = await cax().get(
        `/reports/researcher-demographics${options?.query ? options.query : ''}`,
      );
      return response.data;
    },
  });

export function useResearcherStatsReport(options?: ResearcherStatsOptions) {
  return useQuery(researcherStatsOptions(options));
}

/**
 *
 * Combined Distribution for Gender, Non Student and Student
 */

export type ChartItem = {
  name: string;
  value: number;
  color: string;
};

interface CombinedDistribution {
  gender: ChartItem[];
  non_student: ChartItem[];
  student: ChartItem[];
  age: ChartItem[];
  qualification: ChartItem[];
  affiliation: ChartItem[];
  growth: ChartItem[];
}

export type CombinedDistributionOptions = Partial<
  UseQueryOptions<
    IResponse<CombinedDistribution>,
    IResponse<CombinedDistribution>
  >
> & { query?: string };

export const combinedDistributionOptions = (
  options?: CombinedDistributionOptions,
) =>
  queryOptions({
    ...options,
    queryKey: ['CombinedDistribution', options?.query],
    queryFn: async () => {
      const response = await cax().get(
        `/reports/gender-demographics/${options?.query ? options.query : ''}`,
      );
      return response.data;
    },
  });

export function useCombinedDistributionReport(
  options?: CombinedDistributionOptions,
): [
  {
    genderData: ChartItem[];
    studentData: ChartItem[];
    nonStudentData: ChartItem[];
    ageData: ChartItem[];
    qualificationData: ChartItem[];
    affiliationData: ChartItem[];
    growthData: ChartItem[];
  },
  UseQueryResult<
    IResponse<CombinedDistribution>,
    IResponse<CombinedDistribution>
  >,
] {
  const queryResults = useQuery(combinedDistributionOptions(options));
  const colors = generateDistinctColors(
    queryResults.data?.data?.affiliation?.length || 2,
  );
  const genderData =
    queryResults.data?.data?.gender?.map((item, i) => ({
      ...item,
      color: colors[i],
    })) || [];
  const studentData =
    queryResults.data?.data?.student?.map((item, i) => ({
      ...item,
      color: colors[i],
    })) || [];

  const nonStudentData =
    queryResults.data?.data?.non_student?.map((item, i) => ({
      ...item,
      color: colors[i],
    })) || [];

  const ageData = queryResults?.data?.data?.age || [];

  const qualificationData = queryResults?.data?.data?.qualification || [];

  const affiliationData =
    queryResults?.data?.data?.affiliation?.map((a, i) => ({
      ...a,
      color: colors[i],
    })) || [];

  const growthData = queryResults?.data?.data?.growth || [];

  return [
    {
      genderData,
      studentData,
      nonStudentData,
      ageData,
      qualificationData,
      affiliationData,
      growthData,
    },
    queryResults,
  ];
}

/**
 * Top Researchers
 */

export interface ResearcherItem {
  name: string;
  nationality: number;
  count: number;
}

export interface TopResearchersReport {
  national: ResearcherItem[];
  international: ResearcherItem[];
}

export type TopResearchersOptions = Partial<
  UseQueryOptions<
    IResponse<TopResearchersReport>,
    IResponse<TopResearchersReport>
  >
> & { query?: string };

export const topResearchersOptions = (options?: TopResearchersOptions) =>
  queryOptions({
    ...options,
    queryKey: ['topResearchers', options?.query],
    queryFn: async (): Promise<IResponse<TopResearchersReport>> => {
      const response = await cax().get(
        `/reports/top-researchers/${options?.query ? options.query : ''}`,
      );
      return response.data;
    },
  });

export function useTopResearchersReport(options?: TopResearchersOptions) {
  return useQuery(topResearchersOptions(options));
}
