import { RootState } from '@/redux/store';
import { useUserQuery } from '@hooks/useUserQuery';
import { useShallowEffect } from '@mantine/hooks';
import useReportIrcAdmin from '@pages/auth/reportsAndAnalytics/hooks/useReportIrcAdmin';
import { useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';

interface UseReviewerScopeReturn {
  isSuperAdmin: boolean;
  isIrcAdmin: boolean;
  canView: boolean;
  /** true while the user profile is loading and access is not known yet */
  isLoading: boolean;
  /** true once the list can be requested with the right IRC scope */
  isReady: boolean;
  /** IRC the list is scoped to (undefined = all IRCs, super admin only) */
  ircId?: string;
}

/**
 * Access scope for the reviewer pages.
 *
 * - Super admin can see reviewers of every IRC and pick an IRC to filter.
 * - IRC admin / secretary-admin, secretary and account users only see their
 *   own IRC: the `irc` param is injected when it is missing (e.g. direct
 *   navigation). The backend still enforces the permission for any IRC in the
 *   URL.
 */
export default function useReviewerScope(): UseReviewerScopeReturn {
  const userQuery = useUserQuery();
  const { isLoading } = userQuery;
  const { isSuperAdmin, isIrcAdmin, ircId } = useReportIrcAdmin();
  const myIrcs = useSelector((state: RootState) => state.irc.myIrcs);
  const [searchParams, setSearchParams] = useSearchParams();
  const ircParam = searchParams.get('irc') || undefined;

  const secretaryIrc = !isSuperAdmin
    ? myIrcs.find(
        (irc) =>
          irc.role === 'secretary' &&
          irc.status === 'active' &&
          irc.irc?.irc_status === 'active',
      )
    : undefined;
  const accountIrcs = !isSuperAdmin
    ? (userQuery?.data?.data?.account_ircs ?? [])
    : [];

  const defaultIrcId = [ircId, secretaryIrc?.irc?.id, accountIrcs[0]?.id]
    .filter((id) => id !== undefined && id !== null)
    .map(String)[0];
  const isIrcScoped = !!defaultIrcId;

  useShallowEffect(() => {
    if (isSuperAdmin || !defaultIrcId || ircParam) return;
    const updated = new URLSearchParams(searchParams);
    updated.set('irc', defaultIrcId);
    setSearchParams(updated, { replace: true });
  }, [isSuperAdmin, defaultIrcId, ircParam]);

  return {
    isSuperAdmin,
    isIrcAdmin,
    canView: isSuperAdmin || isIrcScoped,
    isLoading,
    isReady: isSuperAdmin || (isIrcScoped && !!ircParam),
    ircId: ircParam,
  };
}
