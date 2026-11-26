import { IListReponse } from '@/interface/api.interface';
import {
  setAlreadyFixedFields,
  setFixedFollowUpFields,
  setFollowUps,
  setFollowUpsLoading,
  setPendingFollowUpFields,
} from '@/redux/slices/followup.slice';
import { TFollowUps } from '@/validations/followup.validation';
import cax from '@libs/cax';
import { queryOptions, useQuery, UseQueryOptions } from '@tanstack/react-query';
import { useRolePermission } from '@utils/rolePermissions';
import { AxiosError, AxiosResponse } from 'axios';
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';

export interface IFollowUpsByPage {
  irc: ID;
  isSuperAdmin: boolean;
  options?: Partial<UseQueryOptions<IListReponse<TFollowUps>>>;
}

export const followUpsQueryOptions = ({
  irc,
  isSuperAdmin,
  options,
}: IFollowUpsByPage) =>
  queryOptions({
    queryKey: ['/followups/', 'all'],
    queryFn: () =>
      cax()
        .get(
          `/irc/followups/?irc=${irc}&limit=all${isSuperAdmin ? '' : `&submitted=${!isSuperAdmin}`}`,
        )
        .then((res: AxiosResponse<IListReponse<TFollowUps>>) => res.data)
        .catch((err: AxiosError<IListReponse<TFollowUps>>) => {
          throw err.response?.data as IListReponse<TFollowUps>;
        }),
    ...options,
  });

export function useFollowUps({
  irc,
  options,
}: Omit<IFollowUpsByPage, 'isSuperAdmin'>) {
  const { isSuperAdmin } = useRolePermission();
  const dispatch = useDispatch();
  const followUps = useQuery(
    followUpsQueryOptions({
      irc,
      isSuperAdmin,
      options: { ...options, enabled: options?.enabled ?? !!irc },
    }),
  );
  useEffect(() => {
    (async () => {
      await dispatch(setFollowUpsLoading(followUps.isLoading));
      await dispatch(setFollowUps(followUps?.data?.data?.results || []));
      await dispatch(
        setPendingFollowUpFields(
          (
            followUps?.data?.data?.results?.map((followup) =>
              followup?.status === 'pending'
                ? followup?.fields?.map((field) => ({
                    ...field,
                    status: followup?.status,
                    section: followup?.section,
                    is_section: followup?.is_section,
                  })) || []
                : [],
            ) || []
          ).flat(),
        ),
      );
      await dispatch(
        setAlreadyFixedFields(
          (
            followUps?.data?.data?.results?.map((followup) =>
              followup?.status === 'fixed'
                ? followup?.fields?.map((field) => ({
                    ...field,
                    status: followup?.status,
                    section: followup?.section,
                    is_section: followup?.is_section,
                  })) || []
                : [],
            ) || []
          ).flat(),
        ),
      );
      await dispatch(setFixedFollowUpFields([]));
    })();
  }, [followUps?.data, followUps?.isLoading]);

  return followUps;
}
