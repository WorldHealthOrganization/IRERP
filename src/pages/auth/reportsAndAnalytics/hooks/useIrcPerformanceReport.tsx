import { IListReponse, IResponse } from '@/interface/api.interface';
import cax from '@libs/cax';
import {
  InfiniteData,
  queryOptions,
  useInfiniteQuery,
  UseInfiniteQueryOptions,
  useQuery,
  UseQueryOptions,
} from '@tanstack/react-query';
import { generateDistinctColors } from '@utils/colors.utils';

/**
 *
 * IRC Performance Stats
 *
 */
export type IrcStatsData = {
  total_ircs: number;
  avg_turnaround_days: number;
  approval_rate: number;
  ircs_in_pending_reviews: number;
  avg_final_report_submission_time: number;
  total_processing_fees: number;
  top_performing_irc: number;
  total_processing_fees_by_other_irc: number;
};

export type IrcStatsOptions = Partial<
  UseQueryOptions<IResponse<IrcStatsData>, IResponse<IrcStatsData>>
> & { query?: string };

export const ircStatsOptions = (options?: IrcStatsOptions) =>
  queryOptions({
    ...options,
    queryKey: ['ircStats', options?.query],
    queryFn: async () => {
      const response = await cax().get(
        `/reports/irc-performance/${options?.query ? options.query : ''}`,
      );
      return response.data;
    },
  });

export function useIrcStatsReport(options?: IrcStatsOptions) {
  return useQuery(ircStatsOptions(options));
}

// --- Protocol Status ---
export type IrcProtocolStatusItem = {
  irc_name: string;
  submitted: number;
  under_review: number;
  approved: number;
  rejected: number;
  completed: number;
  avg_turnaround_time: number;
  ontime_final_report: number;
  delayed_final_report: number;
};

export type IrcProtocolStatusInfiniteOptions = Partial<
  UseInfiniteQueryOptions<
    IListReponse<IrcProtocolStatusItem>,
    InfiniteData<IListReponse<IrcProtocolStatusItem>>,
    InfiniteData<IListReponse<IrcProtocolStatusItem>>
  >
> & { query?: string };

export function useIrcProtocolStatusInfiniteReport(
  options?: IrcProtocolStatusInfiniteOptions,
) {
  return useInfiniteQuery<
    IListReponse<IrcProtocolStatusItem>,
    InfiniteData<IListReponse<IrcProtocolStatusItem>>,
    InfiniteData<IListReponse<IrcProtocolStatusItem>>
  >({
    ...options,
    queryKey: ['ircProtocolStatusReportInfinite', options?.query],
    queryFn: async ({ pageParam = 0 }) => {
      const baseQuery = options?.query || '';
      const separator = baseQuery.includes('?') ? '&' : '?';
      const response = await cax().get<IListReponse<IrcProtocolStatusItem>>(
        `/reports/irc-performance-table/${baseQuery}${separator}limit=10&offset=${pageParam}`,
      );
      return response.data;
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage) => {
      if (lastPage?.data?.next) {
        const url = new URL(lastPage.data.next);
        const offset = url.searchParams.get('offset');
        return offset ? Number(offset) : undefined;
      }
      return undefined;
    },
  });
}

// --- Turnaround Time ---
export type IrcTurnaroundItem = {
  less_than_14_days: number;
  more_than_14_days: number;
};

export type IrcTurnaroundOptions = Partial<
  UseQueryOptions<IResponse<IrcTurnaroundItem>, IResponse<IrcTurnaroundItem>>
> & { query?: string };

export const ircTurnaroundOptions = (options?: IrcTurnaroundOptions) =>
  queryOptions({
    queryKey: ['irc-turnaround-report'],
    queryFn: async () => {
      const response = await cax().get(
        `/reports/avg-turnaround-percent/${options?.query ? options.query : ''}`,
      );
      return response.data;
    },
    ...options,
  });

export function useIrcTurnaroundReport(options?: IrcTurnaroundOptions) {
  const queryResults = useQuery(ircTurnaroundOptions(options));
  const data = queryResults.data?.data || {
    less_than_14_days: 0,
    more_than_14_days: 0,
  };
  const colors = generateDistinctColors(2);
  const chartData = [
    {
      name: 'Less than 14 days',
      value: data.less_than_14_days,
      color: colors[0],
    },
    {
      name: 'More than 14 days',
      value: data.more_than_14_days,
      color: colors[1],
    },
  ];
  return [chartData, queryResults] as [typeof chartData, typeof queryResults];
}

// --- IRC Members ---
export type IrcMemberItem = {
  id: ID;
  irc_name: string;
  chairman: number;
  admin: number;
  secretary: number;
  secretary_admin: number;
  assistant_secretary: number;
  member: number;
  total_active_members: number;
};

export type IrcMembersOptions = Partial<
  UseQueryOptions<IListReponse<IrcMemberItem>, IListReponse<IrcMemberItem>>
> & { query?: string };

export const ircMembersOptions = (options?: IrcMembersOptions) =>
  queryOptions({
    ...options,
    queryKey: ['ircMembersComposition', options?.query],
    queryFn: async () => {
      const response = await cax().get(
        `/reports/irc-composition${options?.query ? options.query : ''}`,
      );
      return response.data;
    },
  });

export function useIrcMembersReport(options?: IrcMembersOptions) {
  return useQuery(ircMembersOptions(options));
}

export type IrcMembersInfiniteOptions = Partial<
  UseInfiniteQueryOptions<
    IListReponse<IrcMemberItem>,
    InfiniteData<IListReponse<IrcMemberItem>>,
    InfiniteData<IListReponse<IrcMemberItem>>
  >
> & { query?: string };

export function useIrcMembersInfiniteReport(
  options?: IrcMembersInfiniteOptions,
) {
  return useInfiniteQuery<
    IListReponse<IrcMemberItem>,
    InfiniteData<IListReponse<IrcMemberItem>>,
    InfiniteData<IListReponse<IrcMemberItem>>
  >({
    ...options,
    queryKey: ['ircMembersCompositionInfinite', options?.query],
    queryFn: async ({ pageParam = 0 }) => {
      const baseQuery = options?.query || '';
      const separator = baseQuery.includes('?') ? '&' : '?';
      const response = await cax().get<IListReponse<IrcMemberItem>>(
        `/reports/irc-composition/${baseQuery}${separator}limit=10&offset=${pageParam}`,
      );
      return response.data;
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage) => {
      if (lastPage?.data?.next) {
        const url = new URL(lastPage.data.next);
        const offset = url.searchParams.get('offset');
        return offset ? Number(offset) : undefined;
      }
      return undefined;
    },
  });
}
