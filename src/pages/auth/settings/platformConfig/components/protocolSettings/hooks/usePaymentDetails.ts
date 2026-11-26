import { IListReponse } from '@/interface/api.interface';
import useFetch from '@hooks/useFetch';

export function usePaymentDetails() {
  const { data } = useFetch<'get', IListReponse<Record<string, unknown>>>(
    `/protocols/payment/config/`,
    'get',
    {},
    'limit=all',
  );

  return { data: data?.data?.results };
}
