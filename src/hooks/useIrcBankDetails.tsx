import { IListReponse } from '@/interface/api.interface';
import { IBankDetails } from '@/interface/irc-configuration.interface';
import useFetch from './useFetch';

export default function useIrcBankDetails(ircId?: ID) {
  return useFetch<'get', IListReponse<IBankDetails>>(
    '/configure-bank-details/',
    'get',
    {
      enabled: !!ircId,
      retry: false,
    },
    `irc=${ircId}`,
  );
}
