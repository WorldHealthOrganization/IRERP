import { AUTH_REVIEWERS_ROUTE } from '@/route-names';
import { Navigate, useLocation } from 'react-router-dom';

/**
 * Reviewer payments are shown in the Reviewers list and on each reviewer's
 * page. Keeps old links, bookmarks and notifications working.
 */
export default function ReviewerPaymentsRedirect() {
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  params.delete('tab');
  const query = params.toString();
  return (
    <Navigate
      to={`${AUTH_REVIEWERS_ROUTE}${query ? `?${query}` : ''}`}
      replace
    />
  );
}
