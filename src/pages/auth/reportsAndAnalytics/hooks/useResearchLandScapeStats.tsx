import { IResponse } from '@/interface/api.interface';
import cax from '@libs/cax';
import {
  queryOptions,
  useQuery,
  UseQueryOptions,
  UseQueryResult,
} from '@tanstack/react-query';

type LandScapeStatsType = {
  total_protocols: number;
  total_research_areas: number;
  total_student_research: number;
  total_international_collab: number;
  total_number_of_interventional_research: number;
};

export type ResearchLandScapeOptions = Partial<
  UseQueryOptions<IResponse<LandScapeStatsType>, IResponse<LandScapeStatsType>>
> & { query?: string };

export const researchLandScapeStatsOptions = (
  options?: ResearchLandScapeOptions,
) => {
  return queryOptions({
    ...options,
    queryKey: ['researchLandScapeStats', options?.query],
    queryFn: async (): Promise<IResponse<LandScapeStatsType>> => {
      const response = await cax().get(
        `/reports/landscapes/${options?.query ? options.query : ''}`,
      );
      return response.data;
    },
  });
};

export default function useResearchLandScapeStats(
  options?: ResearchLandScapeOptions,
): [
  LandScapeStatsType | undefined,
  UseQueryResult<IResponse<LandScapeStatsType>, IResponse<LandScapeStatsType>>,
] {
  const statsQuery = useQuery(researchLandScapeStatsOptions(options));
  return [statsQuery.data?.data, statsQuery];
}
