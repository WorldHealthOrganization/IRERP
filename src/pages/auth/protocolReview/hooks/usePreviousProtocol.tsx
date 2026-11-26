import { PROTOCOL_STAGES } from '@/constants/protocols';
import { IListReponse, IResponse } from '@/interface/api.interface';
import { IGrandProtocol } from '@/interface/protocol.interface';
import cax from '@libs/cax';
import { queryOptions, useQuery, UseQueryOptions } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';

export const shouldFetchPreviousProtocol = ({
  stage,
  is_amendment,
}: {
  stage?: PROTOCOL_STAGES | string;
  is_amendment?: boolean;
}) =>
  stage === PROTOCOL_STAGES.REVISED_RESUBMISSION ||
  (!!is_amendment && stage === PROTOCOL_STAGES.INITIAL_SUBMISSION);

type ProtocolHistory = {
  id: ID;
  pdf_path: string;
  created_at: string;
  updated_at: string;
  history: IGrandProtocol;
  version: number;
  submission: ID;
};

type PreviousProtocolQueryOptions = Partial<
  UseQueryOptions<
    IListReponse<ProtocolHistory>,
    AxiosError<IResponse<ProtocolHistory>>
  >
>;

interface UsePreviousProtocolOptions {
  id?: ID;
  queryOptions?: PreviousProtocolQueryOptions;
}

export const prevProtocolQueryOptions = (
  id?: ID,
  options?: PreviousProtocolQueryOptions,
) =>
  queryOptions({
    ...options,
    queryKey: ['previous-protocol', id],
    queryFn: () =>
      cax()
        .get(`protocols/history/?protocol=${id}`)
        .then((res: AxiosResponse<IListReponse<ProtocolHistory>>) => res.data)
        .catch((err: AxiosError<IListReponse<ProtocolHistory>>) => {
          throw err.response?.data;
        }),
    enabled: !!id,
    staleTime: Infinity,
  });

export function usePreviousProtocol(options: UsePreviousProtocolOptions) {
  const { queryOptions, id } = options;

  const prevProtocol = useQuery(prevProtocolQueryOptions(id, queryOptions));

  return [prevProtocol.data?.data?.results?.[1] || null, prevProtocol] as const;
}
