import { IRC } from '@/interface/irc.interface';
import { usePlatformSettings } from '@hooks/useAppSettings';
import useMyIrcs from '@hooks/useMyIrcs';
import { useUserQuery } from '@hooks/useUserQuery';
import { useMantineTheme } from '@mantine/core';
import { useAppSettings } from '@pages/auth/settings/platformConfig/hooks/AppSetting';
import { useMemo } from 'react';

// A shared empty array keeps `myIrcs` referentially stable while loading, so
// the memos built on it are not recomputed on every render.
const NO_IRCS: MyIRC[] = [];

export interface MyIRC {
  irc: IRC;
  role: string;
}

export const useSidebarData = () => {
  const theme = useMantineTheme();
  const { settings } = usePlatformSettings();
  const { data: userData, isLoading: isUserLoading } = useUserQuery();
  const { data: myIrcsData, isLoading: isIrcsLoading } = useMyIrcs();

  // Determine if any data is still loading
  const isLoading = isUserLoading || isIrcsLoading;

  // Safely access user data
  const userName = userData?.data?.first_name || 'User';
  const isSuperAdmin = userData?.data?.is_superuser || false;
  const isAccountUser = userData?.data?.is_account_user || false;
  const accountIrcs = userData?.data?.account_ircs ?? [];
  const hasReviewPayments = userData?.data?.has_review_payments || false;

  // Safely map IRC data
  const myIrcs = (myIrcsData?.data?.results || NO_IRCS) as MyIRC[];
  const draftIrc: IRC | undefined = myIrcsData?.data?.results?.find(
    (irc) => irc?.irc?.is_draft,
  )?.irc;

  // Check institution eligibility
  const hasValidInstitution =
    !!userData?.data?.institutions?.length &&
    userData?.data?.nationality === 'Nepali';

  // Use for if configurable max member can join is implemented
  const ircApprovalConfigurations = useAppSettings('irc_approval');
  const _maxMemberCanJoin =
    Number(ircApprovalConfigurations?.settings?.irc_max_member_can_join) || 0;

  const showRegisterButton = useMemo(() => {
    if (isSuperAdmin) {
      return false;
    }
    const activeIRCs = myIrcs?.filter((irc) => !irc?.irc?.is_draft);
    const restrictedRoles = [
      'admin',
      'chairman',
      'secretary',
      'secretary_admin',
    ];
    if (activeIRCs.some((irc) => restrictedRoles.includes(irc?.role))) {
      return false;
    }
    if (activeIRCs.length >= _maxMemberCanJoin) {
      return false;
    }
    return true;
  }, [isSuperAdmin, myIrcs, _maxMemberCanJoin]);

  return {
    theme,
    settings,
    isLoading,
    userName,
    isSuperAdmin,
    isAccountUser,
    accountIrcs,
    hasReviewPayments,
    myIrcs,
    draftIrc,
    hasValidInstitution,
    showRegisterButton,
  };
};
