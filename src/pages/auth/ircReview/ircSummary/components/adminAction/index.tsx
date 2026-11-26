import useIrc from '@hooks/useIrc';
import { getIrcStatus, IRCSTATUS } from '@utils/irc.utils';
import { useParams } from 'react-router-dom';
import DeactivateStatus from '../reviewStatus/components/deactivateStatus';
import RejectedStatus from '../reviewStatus/components/rejectedStatus';
import IrcApplicationActionSkeleton from '../skeleton/ircApplicationActionSkeleton';
import AdminActiveSummaryComponent from './components/active';
import PendingApprovalIrc from './components/pendingApproval';

const AdminAction = () => {
  const { id } = useParams();
  const ircDetails = useIrc({ ircId: id as ID, options: { enabled: !!id } });
  const ircStatus = getIrcStatus(ircDetails?.data?.data);

  if (ircDetails.isLoading) return <IrcApplicationActionSkeleton />;

  return ircStatus?.includes(IRCSTATUS.PENDING_APPROVAL) ? (
    <PendingApprovalIrc />
  ) : ircStatus?.includes(IRCSTATUS.REJECTED) ? (
    <RejectedStatus />
  ) : ircStatus?.includes(IRCSTATUS.INACTIVE) ? (
    <DeactivateStatus />
  ) : ircStatus?.includes(IRCSTATUS.ACTIVE) ? (
    <AdminActiveSummaryComponent />
  ) : (
    <PendingApprovalIrc />
  );
};

export default AdminAction;
