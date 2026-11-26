import { useMemo } from 'react';
import { useReviewerSummary } from './useReviewerDetail';

export interface IReviewerTotals {
  total: number;
  awaiting: number;
  inProgress: number;
  completed: number;
  declined: number;
}

/**
 * A reviewer's name and assignment counts for the reviewer pages. The summary
 * has one row per IRC when the user sees several IRCs; counts are added up.
 */
export default function useReviewerTotals(
  reviewerId: ID,
  ircId: string | undefined,
  enabled: boolean,
) {
  const summary = useReviewerSummary(
    { reviewer: reviewerId, irc: ircId },
    enabled,
  );
  const summaryRows = useMemo(
    () => summary.data?.data?.results ?? [],
    [summary.data],
  );
  const totals = useMemo<IReviewerTotals>(
    () =>
      summaryRows.reduce(
        (acc, row) => ({
          total: acc.total + row.total_protocols,
          awaiting: acc.awaiting + (row.awaiting_count ?? 0),
          inProgress: acc.inProgress + row.in_progress_count,
          completed: acc.completed + row.completed_count,
          declined: acc.declined + (row.declined_count ?? 0),
        }),
        { total: 0, awaiting: 0, inProgress: 0, completed: 0, declined: 0 },
      ),
    [summaryRows],
  );
  const lastAssignedDate = summaryRows
    .map((row) => row.last_assigned_date)
    .filter((date): date is string => !!date)
    .sort()
    .pop();

  return {
    summary,
    summaryRows,
    reviewer: summaryRows[0],
    totals,
    lastAssignedDate,
  };
}
