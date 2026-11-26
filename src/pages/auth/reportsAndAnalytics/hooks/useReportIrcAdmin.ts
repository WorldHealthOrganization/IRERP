import { RootState } from '@/redux/store';
import { useUserQuery } from '@hooks/useUserQuery';
import { useSelector } from 'react-redux';
import { formatIrcName } from '@utils/irc.utils';

interface UseReportIrcAdminReturn {
  isSuperAdmin: boolean;
  isIrcAdmin: boolean;
  ircId: ID | null;
  ircName: string | null;
}

export default function useReportIrcAdmin(): UseReportIrcAdminReturn {
  const userData = useUserQuery();
  const myIrcs = useSelector((state: RootState) => state.irc.myIrcs);

  const isSuperAdmin = userData?.data?.data?.is_superuser || false;

  const ircAdminIrc = !isSuperAdmin
    ? myIrcs.find(
        (irc) =>
          ['admin', 'secretary_admin'].includes(irc.role) &&
          irc.irc?.irc_status === 'active' &&
          irc.is_active_admin,
      )
    : null;

  return {
    isSuperAdmin,
    isIrcAdmin: !!ircAdminIrc,
    ircId: ircAdminIrc ? String(ircAdminIrc.irc?.id) : null,
    ircName: ircAdminIrc?.irc?.name
      ? formatIrcName(ircAdminIrc.irc.name, ircAdminIrc.irc.district)
      : null,
  };
}
