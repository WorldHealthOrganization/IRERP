import { IResponse } from '@/interface/api.interface';
import { TSAEParticipants } from '@/validations/protocol/postApproval.validation';
import cax from '@libs/cax';
import {
  mutationOptions,
  useMutation,
  UseMutationOptions,
} from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import { SAEParticipant } from '../protocolPostApproval.interface';

interface ParticipantMutation {
  options: Partial<
    UseMutationOptions<
      IResponse<SAEParticipant>,
      IResponse<TSAEParticipants>,
      TSAEParticipants
    >
  >;
}

export const participantMutationOptions = (
  options: ParticipantMutation['options'] | undefined,
) => {
  return mutationOptions({
    mutationKey: ['protocol-post-approval-reports'],
    mutationFn: async (data: TSAEParticipants) =>
      cax()
        .post(`/protocols/sae-participants/`, data)
        .then((res: AxiosResponse<IResponse<SAEParticipant>>) => res.data)
        .catch((err: AxiosError<IResponse<SAEParticipant>>) => {
          throw err.response?.data as IResponse<SAEParticipant>;
        }),
    ...options,
  });
};

export function useParticipantMutation(options?: {
  mutationOptions?: ParticipantMutation['options'];
}) {
  const participantMutation = useMutation(
    participantMutationOptions(options?.mutationOptions),
  );

  return participantMutation;
}
