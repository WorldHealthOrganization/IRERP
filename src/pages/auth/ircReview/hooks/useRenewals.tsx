import { IListReponse } from '@/interface/api.interface';
import { IRCRenewal } from '@/interface/irc.interface';
import {
  setCurrentRenewal,
  setRenewalLoading,
  setRenewals,
} from '@/redux/slices/renewal.slice';
import useFetch from '@hooks/useFetch';
import useIrc from '@hooks/useIrc';
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';

export default function useRenewals({ ircId }: { ircId: ID }) {
  const dispatch = useDispatch();
  const ircDetails = useIrc({
    ircId: ircId as ID,
    options: { enabled: !!ircId },
  });
  const irc = ircDetails?.data?.data;
  const renewalData = useFetch<'get', IListReponse<IRCRenewal>>(
    `/irc/renewals/`,
    'get',
    { enabled: !!irc?.id },
    `irc=${irc?.id}&limit=all`,
  );

  useEffect(() => {
    dispatch(setRenewalLoading(renewalData.isLoading));

    const renewals = renewalData.data?.data?.results;
    dispatch(setRenewals(renewals));
    const draftRenewal = renewals?.find((r) => r.status === 'draft');
    const pendingRenewal = renewals?.find((r) => r.status === 'pending');

    if (draftRenewal || pendingRenewal) {
      dispatch(setCurrentRenewal(draftRenewal || pendingRenewal));
    }
  }, [renewalData?.data, renewalData?.isLoading, dispatch]);
}
