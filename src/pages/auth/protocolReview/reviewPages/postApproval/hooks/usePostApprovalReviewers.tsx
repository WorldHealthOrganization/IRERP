import { IListReponse } from '@/interface/api.interface';
import cax from '@libs/cax';
import { queryOptions, useQuery, UseQueryOptions } from '@tanstack/react-query';
import { PostApprovalReviewer } from '../protocolPostApproval.interface';

export const postApprovalReviewersOptions = (
  id: ID,
  options?: Partial<
    UseQueryOptions<
      IListReponse<PostApprovalReviewer>,
      PostApprovalReviewer,
      IListReponse<PostApprovalReviewer>
    >
  >,
  filters?: string,
) => {
  return queryOptions({
    queryKey: ['post-approval-reviewers', id, filters],
    queryFn: async () =>
      cax()
        .get(
          `/protocols/actionable-report-reviewers/?actionable_report=${id}${filters ? `&${filters}` : ''}`,
        )
        .then((res) => res.data)
        .catch((err) => {
          throw err.response?.data;
        }),
    ...options,
  });
};

export function usePostApprovalReviewers(
  id: ID,
  options?: Partial<
    UseQueryOptions<
      IListReponse<PostApprovalReviewer>,
      PostApprovalReviewer,
      IListReponse<PostApprovalReviewer>
    >
  >,
  filters?: string,
) {
  return useQuery(postApprovalReviewersOptions(id, options, filters));
}
