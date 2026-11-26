import { IResponse, IResponseError } from '@/interface/api.interface';
import { IRCReadinessScore } from '@/validations/irc.validation';
import cax from '@libs/cax';
import { queryOptions } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';

export function redinessScoreQueryOption(id: ID) {
  return queryOptions({
    queryKey: [`/irc/${id}/readiness-score/`],
    queryFn: () =>
      cax()
        .get(`/irc/${id}/readiness-score/`)
        .then((res: AxiosResponse<IResponse<IRCReadinessScore>>) => res.data)
        .catch((err) => {
          throw (err as AxiosError).response?.data as IResponseError;
        }),
  });
}
