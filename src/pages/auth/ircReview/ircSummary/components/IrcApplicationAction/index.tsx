import AdminAction from '@pages/auth/ircReview/ircSummary/components/adminAction';
import SuperAdminAction from '@pages/auth/ircReview/ircSummary/components/superAdminAction';
import { useRolePermission } from '@utils/rolePermissions';
import { useParams } from 'react-router-dom';
import ReviewStatusPage from '../reviewStatus/reviewStatusPage';

const IrcApplicationAction = () => {
  const { id } = useParams();
  const { checkPermission, isSuperAdmin } = useRolePermission({
    ircId: id,
  });

  return isSuperAdmin ? (
    <SuperAdminAction />
  ) : checkPermission(['admin', 'secretary_admin']) ? (
    <AdminAction />
  ) : checkPermission(['chairman']) ? (
    <ReviewStatusPage title="IRC Approved" desc="Your IRC has been approved." />
  ) : (
    <ReviewStatusPage title="IRC Approved" desc="Your IRC has been approved." />
  );
};

export default IrcApplicationAction;
