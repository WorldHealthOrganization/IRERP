import { IListReponse, IResponse } from '@/interface/api.interface';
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
 * Study Design Report
 *
 */

export type StudyDesignReport = {
  name: string;
  color: string;
  value: number;
};

interface StudyDesignReportOptions extends Partial<
  UseQueryOptions<
    IListReponse<StudyDesignReport>,
    IListReponse<StudyDesignReport>
  >
> {
  query?: string;
}

export const studyDesignReportOptions = (
  options?: StudyDesignReportOptions,
) => {
  return queryOptions({
    ...options,
    queryKey: ['studyDesignReport', options?.query],
    queryFn: async (): Promise<IListReponse<StudyDesignReport>> => {
      const response = await cax().get(
        `/reports/research-type/${options?.query ? options.query : ''}`,
      );
      return response.data;
    },
  });
};

export const useStudyDesignReport = (
  options: StudyDesignReportOptions,
): [
  StudyDesignReport[],
  UseQueryResult<
    IListReponse<StudyDesignReport>,
    IListReponse<StudyDesignReport>
  >,
] => {
  const queryResults = useQuery(studyDesignReportOptions(options));
  const data = queryResults?.data?.data?.results || [];
  const colors = generateDistinctColors(data.length);

  return [
    data.map((d, i) => ({
      ...d,
      color: colors[i],
    })),
    queryResults,
  ];
};

/**
 *
 * Review Type Report
 *
 */

export type ReviewTypeReport = {
  name: string;
  color?: string;
  value: number;
};

interface ReviewTypeReportOptions extends Partial<
  UseQueryOptions<
    IListReponse<ReviewTypeReport>,
    IListReponse<ReviewTypeReport>
  >
> {
  query?: string;
}

export const reviewTypeReportOptions = (options?: ReviewTypeReportOptions) => {
  return queryOptions({
    ...options,
    queryKey: ['reviewTypeReport', options?.query],
    queryFn: async (): Promise<IListReponse<ReviewTypeReport>> => {
      const response = await cax().get(
        `/reports/review-type/${options?.query ? options.query : ''}`,
      );
      return response.data;
    },
  });
};

export const useReviewTypeReport = (
  options?: ReviewTypeReportOptions,
): [
  ReviewTypeReport[],
  UseQueryResult<
    IListReponse<ReviewTypeReport>,
    IListReponse<ReviewTypeReport>
  >,
] => {
  const queryResults = useQuery(reviewTypeReportOptions(options));
  const data = queryResults?.data?.data?.results || [];
  const colors = generateDistinctColors(data.length);

  return [
    data.map((d, i) => ({
      ...d,
      color: colors[i],
    })),
    queryResults,
  ];
};

/**
 *
 * Sample Shipment Report
 *
 */

interface SampleShipmentReport {
  value: number;
  shipped: number;
  total: number;
}

interface SampleShipmentReportOptions extends Partial<
  UseQueryOptions<
    IResponse<SampleShipmentReport>,
    IResponse<SampleShipmentReport>
  >
> {
  query?: string;
}

export const sampleShipmentOptions = (
  options?: SampleShipmentReportOptions,
) => {
  return queryOptions({
    ...options,
    queryKey: ['sampleShipmentReport', options?.query],
    queryFn: async (): Promise<IResponse<SampleShipmentReport>> => {
      const response = await cax().get(
        `/reports/sample-shipment/${options?.query ? options.query : ''}`,
      );
      return response.data;
    },
  });
};

export const useSampleShipmentReport = (
  options?: SampleShipmentReportOptions,
) => {
  return useQuery(sampleShipmentOptions(options));
};
