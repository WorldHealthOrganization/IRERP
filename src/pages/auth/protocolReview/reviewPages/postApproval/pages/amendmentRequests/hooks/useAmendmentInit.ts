import { IResponse } from '@/interface/api.interface';
import { IProtocolForm } from '@/interface/protocol.interface';
import cax from '@libs/cax';
import {
  mutationOptions,
  useMutation,
  UseMutationOptions,
} from '@tanstack/react-query';
import { AxiosResponse } from 'axios';

interface AmendmentQueryArgs {
  id: ID;
  options?: Partial<
    UseMutationOptions<
      IResponse<IProtocolForm>,
      IResponse<IProtocolForm>,
      undefined
    >
  >;
}

export const amendmentInitMOption = ({ id, ...args }: AmendmentQueryArgs) =>
  mutationOptions({
    ...args.options,
    mutationKey: ['amendmentInit'],
    mutationFn: async () => {
      return cax()
        .post(`/protocols/about/${id}/start-amendment/`)
        .then((res: AxiosResponse<IResponse<IProtocolForm>>) => res.data);
    },
  });

export default function useAmendmentInit(args: AmendmentQueryArgs) {
  return useMutation(amendmentInitMOption(args));
}
