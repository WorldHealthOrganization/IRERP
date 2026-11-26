import { IListReponse, IResponse } from '@/interface/api.interface';
import { TFollowUps } from '@/validations/followup.validation';
import cax from '@libs/cax';
import { queryOptions, useQuery, UseQueryOptions } from '@tanstack/react-query';
import { AxiosResponse } from 'axios';
import { useMemo } from 'react';

export interface UseFollowUpsOptions {
  irc: ID;
  isSuperAdmin: boolean;
  all?: boolean;
  isRenewal?: boolean;
  options?: Partial<UseQueryOptions<AxiosResponse<IListReponse<TFollowUps>>>>;
}

export const followUpsQueryOption = ({
  irc,
  isSuperAdmin,
  all = false,
  isRenewal = false,
  options,
}: UseFollowUpsOptions) =>
  queryOptions({
    queryKey: [
      '/followups/',
      irc,
      {
        submitted: all ? 'all' : !isSuperAdmin,
        isRenewal,
      },
    ],
    queryFn: (): Promise<AxiosResponse<IListReponse<TFollowUps>>> =>
      cax().get(
        `/irc/followups/?irc=${irc}${all ? '' : `&submitted=${!isSuperAdmin}`}${isRenewal ? '&type=renewal' : '&type=registration'}&limit=all`,
      ),
    ...options,
    enabled: (options?.enabled ?? true) && !!irc,
    staleTime: 1000,
  });

export default function useFollowUps({
  irc,
  isSuperAdmin,
  all = false,
  isRenewal = false,
  options,
}: UseFollowUpsOptions) {
  const allFollowUpsData = useQuery(
    followUpsQueryOption({ irc, isSuperAdmin, all, options, isRenewal }),
  );
  const { pendingFollowUps, fixedFollowUps, resolvedFollowUps, allFollowUps } =
    useMemo(() => {
      let pendingFollowUps: TFollowUps[] = [];
      let fixedFollowUps: TFollowUps[] = [];
      let resolvedFollowUps: TFollowUps[] = [];
      let allFollowUps: TFollowUps[] =
        allFollowUpsData.data?.data?.data?.results || [];

      allFollowUps.forEach((followUp) => {
        if (followUp.status === 'pending') pendingFollowUps.push(followUp);
        if (followUp.status === 'fixed') fixedFollowUps.push(followUp);
        if (followUp.status === 'resolved') resolvedFollowUps.push(followUp);
      });
      pendingFollowUps = pendingFollowUps.sort((a, b) => {
        if ('id' in a && 'id' in b && a.id && b.id) {
          return b.id - a.id;
        }
        return 0;
      });
      fixedFollowUps = fixedFollowUps.sort((a, b) => {
        if ('id' in a && 'id' in b && a.id && b.id) {
          return b.id - a.id;
        }
        return 0;
      });
      resolvedFollowUps = resolvedFollowUps.sort((a, b) => {
        if ('id' in a && 'id' in b && a.id && b.id) {
          return b.id - a.id;
        }
        return 0;
      });
      allFollowUps = allFollowUps.sort((a, b) => {
        if ('id' in a && 'id' in b && a.id && b.id) {
          return b.id - a.id;
        }
        return 0;
      });

      return {
        pendingFollowUps,
        fixedFollowUps,
        resolvedFollowUps,
        allFollowUps,
      };
    }, [allFollowUpsData?.data]);

  return {
    isLoading: allFollowUpsData.isLoading,
    pendingFollowUps,
    fixedFollowUps,
    resolvedFollowUps,
    allFollowUps,
    query: allFollowUpsData,
  };
}

export interface UseFollowUpReturn {
  id: ID;
}

export const followUpQueryOption = (
  id?: ID,
  options?: Partial<UseQueryOptions<AxiosResponse<IResponse<TFollowUps>>>>,
) =>
  queryOptions({
    queryKey: [`followup`, id],
    queryFn: () => cax().get(`/irc/followups/${id}/`),
    ...options,
    enabled: (options?.enabled ?? true) && !!id,
  });

export function useFollowUp({ id }: UseFollowUpReturn) {
  const followUpData = useQuery(followUpQueryOption(id));
  return followUpData;
}
