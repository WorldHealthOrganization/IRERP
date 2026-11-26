import { IListReponse } from '@/interface/api.interface';
import {
  IIrcReviewer,
  IIrcReviewerProtocol,
  IReviewerFilters,
} from '@/interface/reviewer.interface';
import cax from '@libs/cax';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { clearObject } from '@utils/objectUtils';
import { REVIEWER_PROTOCOLS_URL, REVIEWERS_URL } from '../reviewers.constants';

type ReviewerProtocolsParams = Omit<IReviewerFilters, 'search'> & {
  reviewer: ID;
  offset?: number;
  limit?: number;
};

/** Protocols assigned to one reviewer, with protocol and review status. */
export function useReviewerProtocols(
  params: ReviewerProtocolsParams,
  enabled = true,
) {
  const cleanParams = clearObject(params);
  return useQuery({
    queryKey: [REVIEWER_PROTOCOLS_URL, cleanParams],
    queryFn: async () => {
      const response = await cax().get<IListReponse<IIrcReviewerProtocol>>(
        `/${REVIEWER_PROTOCOLS_URL}/`,
        { params: cleanParams },
      );
      return response.data;
    },
    enabled: enabled && !!params.reviewer,
    placeholderData: keepPreviousData,
  });
}

/** Summary row(s) of one reviewer (one per IRC). */
export function useReviewerSummary(
  params: { reviewer: ID; irc?: string },
  enabled = true,
) {
  const cleanParams = clearObject({ ...params, limit: 100 });
  return useQuery({
    queryKey: [REVIEWERS_URL, 'summary', cleanParams],
    queryFn: async () => {
      const response = await cax().get<IListReponse<IIrcReviewer>>(
        `/${REVIEWERS_URL}/`,
        { params: cleanParams },
      );
      return response.data;
    },
    enabled: enabled && !!params.reviewer,
  });
}
