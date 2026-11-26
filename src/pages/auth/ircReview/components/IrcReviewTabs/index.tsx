import { IRC } from '@/interface/irc.interface';
import { useAuthLayout } from '@/layouts/auth/auth.layout';
import { AUTH_DASHBOARD } from '@/route-names';
import useIrc from '@hooks/useIrc';
import { Navigate, useParams } from 'react-router-dom';
import IrcReviewTopbar from '../../Topbar';
import Tabs from './Tabs';

export default function IrcReviewTabs() {
  const { id } = useParams();
  const irc = useIrc({ ircId: id as ID, options: { enabled: !!id } });

  useAuthLayout((options) => {
    if (options && options.navbar) {
      options.navbar.width = 300;
    }
  }, []);

  if (!irc.isLoading && !irc.data)
    return <Navigate to={AUTH_DASHBOARD} replace />;
  return (
    <>
      <IrcReviewTopbar irc={irc?.data?.data} isLoading={irc.isLoading} />
      {!irc.isLoading && <Tabs irc={irc?.data?.data as IRC} />}
    </>
  );
}
