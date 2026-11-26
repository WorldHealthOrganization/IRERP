import { IRC } from '@/interface/irc.interface';
import { AUTH_IRC_REGISTER_REVIEW_ROUTE } from '@/route-names';
import TabsComponent from '@components/Tabs/Tabs';
import { useRolePermission } from '@utils/rolePermissions';
import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import useIrcTabs from '../../hooks/useIrcViewTabs';

export default function Tabs({ irc }: { irc: IRC }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { role } = useRolePermission({ ircId: irc.id });

  const { tabs } = useIrcTabs({
    id: irc.id as ID,
    role: role as string,
  });

  const pathname =
    location.pathname.charAt(location.pathname.length - 1) === '/'
      ? location.pathname.slice(0, -1)
      : location.pathname;

  useEffect(() => {
    if (tabs?.every((tab) => !tab.isAllowed)) {
      navigate(AUTH_IRC_REGISTER_REVIEW_ROUTE.replace(':id', String(irc.id)));
    }
  }, []);

  useEffect(() => {
    if (
      AUTH_IRC_REGISTER_REVIEW_ROUTE.replace(
        ':id',
        irc.id as unknown as string,
      ) === pathname
    ) {
      const tab = tabs.find((tab) => tab.isAllowed);
      if (tab?.path) {
        navigate(tab?.path, { replace: true });
      }
    }
  }, [pathname, tabs]);
  return (
    <TabsComponent
      selected={
        tabs.find((item) => item.path === location.pathname)?.id || 'summary'
      }
      items={tabs.filter((tab) => tab.isAllowed)}
    />
  );
}
