import { IListReponse, IResponse } from '@/interface/api.interface';
import type { IRC } from '@/interface/irc.interface';
import {
  setActiveIrc,
  setDraftIrcData,
  setIrcLoading,
  setMyIrc,
  setMyIrcs,
  setPendingApprovalIrc,
} from '@/redux/slices/irc.slice';
import { IRCMember } from '@/validations/irc.validation';
import cax from '@libs/cax';
import { queryOptions, useQuery, UseQueryResult } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import { useDispatch } from 'react-redux';
import useIrc from './useIrc';

export function myIrcsQueryOption() {
  return queryOptions({
    queryKey: [`/profiles/irc/`, null],
    queryFn: () =>
      cax()
        .get(`/profiles/irc/`)
        .then((res: AxiosResponse<IListReponse<IRCMember<IRC>>>) => res.data)
        .catch((err: AxiosError<IResponse<IRCMember<IRC>>>) => {
          throw err.response?.data as IResponse<IRCMember<IRC>>;
        }),
    retry: false,
    staleTime: Infinity,
    gcTime: Infinity,
  });
}

export default function useMyIrcs(): UseQueryResult<
  IListReponse<IRCMember<IRC>>
> {
  const dispatch = useDispatch();
  const ircs = useQuery(myIrcsQueryOption());
  if (ircs.isSuccess) dispatch(setMyIrcs(ircs.data.data?.results || []));

  const myIrc = ircs?.data?.data?.results
    ?.filter(
      (irc) =>
        !['inactive', 'rejected'].includes(irc?.irc?.irc_status) &&
        !!irc?.is_active_admin,
    )
    .find((irc) => irc.role === 'admin' || irc.role === 'secretary_admin');

  const myIrcDetail = useIrc({
    ircId: myIrc?.irc?.id as ID,
    options: {
      enabled: !!myIrc?.irc?.id,
      refetchOnWindowFocus: false,
    },
  });
  if (myIrcDetail.isSuccess) {
    dispatch(setDraftIrcData(myIrcDetail?.data?.data));
    dispatch(setPendingApprovalIrc(myIrcDetail?.data?.data));
    dispatch(setActiveIrc(myIrcDetail?.data?.data));
    dispatch(setMyIrc(myIrcDetail?.data?.data));
  }

  const loading = ircs.isLoading || myIrcDetail.isLoading;
  dispatch(setIrcLoading(loading));
  return ircs;
}
