import { POST_APPROVAL_REPORT_TYPES } from '@/constants/protocols';
import { IListReponse } from '@/interface/api.interface';
import { ProtocolPostApprovalParams } from '@/interface/protocol.interface';
import cax from '@libs/cax';
import {
  queryOptions,
  useQuery,
  UseQueryOptions,
  UseQueryResult,
} from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import { useParams } from 'react-router-dom';
import { PostApprovalReport } from '../protocolPostApproval.interface';

export interface PostApprovalReportQuery {
  options: Partial<
    UseQueryOptions<
      IListReponse<PostApprovalReport>,
      PostApprovalReport,
      IListReponse<PostApprovalReport>
    >
  >;
}

type PostApprovalReportsReturnType = [
  postApprovalReportData: PostApprovalReport[],
  postAppprovalReportQuery: UseQueryResult<IListReponse<PostApprovalReport>>,
];

export const postApprovalReportsQueryOptions = (
  reportType: POST_APPROVAL_REPORT_TYPES,
  options?: {
    queryOptions?: PostApprovalReportQuery['options'];
    filters?: string;
    protocolId?: ID;
  },
) =>
  queryOptions({
    queryKey: ['protocol-post-approval-reports', reportType, options?.filters],
    queryFn: async () =>
      cax()
        .get(
          `/protocols/actionable-reports/?report_type=${reportType}&protocol=${options?.protocolId}${options?.filters ? `&${options.filters}` : ''}`,
        )
        .then(
          (res: AxiosResponse<IListReponse<PostApprovalReport>>) => res.data,
        )
        .catch((err: AxiosError<IListReponse<PostApprovalReport>>) => {
          throw err.response?.data as IListReponse<PostApprovalReport>;
        }),
    ...options?.queryOptions,
  });

export function usePostApprovalReports(
  reportType: POST_APPROVAL_REPORT_TYPES,
  options?: {
    protocolId?: ID;
    queryOptions?: PostApprovalReportQuery['options'];
    filters?: string;
  },
): PostApprovalReportsReturnType {
  const { id } = useParams<ProtocolPostApprovalParams>();
  const postAppprovalReportQuery = useQuery(
    postApprovalReportsQueryOptions(reportType, {
      queryOptions: options?.queryOptions,
      filters: options?.filters,
      protocolId: options?.protocolId || id,
    }),
  );

  return [
    postAppprovalReportQuery?.data?.data?.results || [],
    postAppprovalReportQuery as UseQueryResult<
      IListReponse<PostApprovalReport>
    >,
  ];
}
