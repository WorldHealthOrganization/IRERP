import { IListReponse, IResponse } from '@/interface/api.interface';
import cax from '@libs/cax';
import {
  mutationOptions,
  queryOptions,
  useMutation,
  UseMutationOptions,
  useQuery,
  UseQueryOptions,
} from '@tanstack/react-query';
import {
  PostApprovalCommunication,
  PostApprovalCommunicationForm,
} from '../protocolPostApproval.interface';

export const postApprovalCommunicationsOptions = (
  id: ID,
  options?: Partial<
    UseQueryOptions<
      IListReponse<PostApprovalCommunication>,
      PostApprovalCommunication,
      IListReponse<PostApprovalCommunication>
    >
  >,
) => {
  return queryOptions({
    queryKey: ['post-approval-communications', id],
    queryFn: async () =>
      cax()
        .get(`/protocols/communications/?actionable_report=${id}`)
        .then((res) => res.data)
        .catch((err) => {
          throw err.response?.data;
        }),
    ...options,
  });
};

export function usePostApprovalCommunications(
  id: ID,
  options?: Partial<
    UseQueryOptions<
      IListReponse<PostApprovalCommunication>,
      PostApprovalCommunication,
      IListReponse<PostApprovalCommunication>
    >
  >,
) {
  return useQuery(postApprovalCommunicationsOptions(id, options));
}

export function postApprovalCommunicationMutationOptions(
  options?: Partial<
    UseMutationOptions<
      IResponse<PostApprovalCommunication>,
      IResponse<PostApprovalCommunication>,
      PostApprovalCommunicationForm
    >
  >,
) {
  return mutationOptions({
    mutationKey: ['post-approval-communication'],
    mutationFn: (data: PostApprovalCommunicationForm) =>
      cax()
        .post('/protocols/communications/', data)
        .then((res) => res.data),
    ...options,
  });
}

export function usePostApprovalCommunicationMutation(
  options?: Partial<
    UseMutationOptions<
      IResponse<PostApprovalCommunication>,
      IResponse<PostApprovalCommunication>,
      PostApprovalCommunicationForm
    >
  >,
) {
  return useMutation(postApprovalCommunicationMutationOptions(options));
}
