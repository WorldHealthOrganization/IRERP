import { useShallowEffect } from '@mantine/hooks';
import { useParams, useSearchParams } from 'react-router-dom';
import { allowedFilters } from '../components/filter/reportFilter.utils';
import { ReportParams } from '../reports.interface';
import useReportIrcAdmin from './useReportIrcAdmin';

const UTILITY_KEYS = ['offset', 'limit', 'query', 'sort_by', 'order', 'irc'];

/**
 * Scopes URL search params to only include keys relevant
 * to the current report type. Strips non-relevant params
 * on mount and when reportType changes.
 *
 * For irc_admin users, automatically injects the `irc` param
 * when it is missing from the URL (e.g. direct navigation).
 */
export default function useFilterScope() {
  const { reportType } = useParams<ReportParams>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { isIrcAdmin, ircId } = useReportIrcAdmin();

  useShallowEffect(() => {
    if (!reportType) return;

    const validKeys = allowedFilters[reportType];
    if (!validKeys) return;

    const allValidKeys = new Set([...validKeys, ...UTILITY_KEYS]);

    let changed = false;
    const cleaned = new URLSearchParams();

    for (const [key, value] of searchParams.entries()) {
      if (allValidKeys.has(key)) {
        cleaned.set(key, value);
      } else {
        changed = true;
      }
    }

    if (isIrcAdmin && ircId && !cleaned.has('irc')) {
      cleaned.set('irc', String(ircId));
      changed = true;
    }

    if (changed) {
      setSearchParams(cleaned, { replace: true });
    }
  }, [reportType, searchParams, setSearchParams, isIrcAdmin, ircId]);
}
