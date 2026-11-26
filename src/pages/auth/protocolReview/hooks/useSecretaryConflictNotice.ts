import { ProtocolReviewParams } from '@/interface/protocol.interface';
import useProtocolReview from '@/queries/protocolQuery';
import { useRolePermission } from '@utils/rolePermissions';
import { useParams } from 'react-router-dom';
import { isDelegatedProtocolAdmin } from '../utils/secretaryDelegation.utils';
import useRole from './useRole';

export default function useSecretaryConflictNotice() {
  const { id } = useParams<ProtocolReviewParams>();
  const [protocol] = useProtocolReview({ protocolId: id as ID });
  const [currentRole] = useRole(id);
  const hasSecretaryConflict =
    protocol?.about?.has_conflict_of_interest_for_secretary === true;
  const { checkPermission } = useRolePermission({
    ircId: protocol?.about?.assigned_irc,
  });

  return {
    currentRole,
    hasConflictedSecretaryRole:
      hasSecretaryConflict && checkPermission(['secretary', 'secretary_admin']),
    hasDelegatedProtocolAdminRole: isDelegatedProtocolAdmin({
      role: currentRole,
      hasConflictOfInterest: hasSecretaryConflict,
    }),
  };
}
