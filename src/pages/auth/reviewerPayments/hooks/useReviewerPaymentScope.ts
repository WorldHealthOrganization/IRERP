import { RootState } from '@/redux/store';
import { useUserQuery } from '@hooks/useUserQuery';
import { useShallowEffect } from '@mantine/hooks';
import { useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';

interface UseReviewerPaymentScopeReturn {
  /** true while the user profile is loading and access is not known yet */
  isLoading: boolean;
  /** Account user, Secretary or Secretary Admin of the IRC in the URL */
  canView: boolean;
  /** Account user of the IRC in the URL (can pay and revert) */
  canPay: boolean;
  /** true once the IRC is in the URL and the user can view its payments */
  isReady: boolean;
  ircId?: string;
  /** Page period (YYYY-MM months); none = all time */
  fromMonth?: string;
  toMonth?: string;
}

/**
 * Access scope for reviewer payments. Account users of an IRC pay reviewers;
 * its active Secretary / Secretary Admin can view read-only. The first
 * allowed IRC is put in the URL when missing (when `enabled`). The period is
 * the page's from_month / to_month filter. The backend enforces the same rules.
 */
export default function useReviewerPaymentScope(
  /** Put the default IRC in the URL */
  enabled = true,
): UseReviewerPaymentScopeReturn {
  const userQuery = useUserQuery();
  const myIrcs = useSelector((state: RootState) => state.irc.myIrcs);
  const [searchParams, setSearchParams] = useSearchParams();
  const ircParam = searchParams.get('irc') || undefined;

  const accountIrcIds = (userQuery?.data?.data?.account_ircs ?? []).map((irc) =>
    String(irc.id),
  );
  const secretaryIrcIds = myIrcs
    .filter(
      (irc) =>
        ['secretary', 'secretary_admin'].includes(irc.role) &&
        irc.status === 'active' &&
        irc.irc?.irc_status === 'active',
    )
    .map((irc) => String(irc.irc?.id));
  const allowedIrcIds = [...accountIrcIds, ...secretaryIrcIds];
  const defaultIrcId = allowedIrcIds[0];

  useShallowEffect(() => {
    // Only for users who can view payments somewhere
    if (!enabled || !defaultIrcId || ircParam) return;
    const updated = new URLSearchParams(searchParams);
    updated.set('irc', defaultIrcId);
    setSearchParams(updated, { replace: true });
  }, [enabled, defaultIrcId, ircParam]);

  const canView = !!ircParam && allowedIrcIds.includes(ircParam);

  return {
    isLoading: !!userQuery?.isLoading,
    canView,
    canPay: !!ircParam && accountIrcIds.includes(ircParam),
    isReady: canView,
    ircId: ircParam,
    fromMonth: searchParams.get('from_month') || undefined,
    toMonth: searchParams.get('to_month') || undefined,
  };
}
