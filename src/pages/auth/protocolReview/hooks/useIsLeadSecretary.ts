import { ProtocolReviewParams } from '@/interface/protocol.interface';
import useProtocolReview from '@/queries/protocolQuery';
import { RootState } from '@/redux/store';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';

export default function useIsLeadSecretary() {
  const { id } = useParams<ProtocolReviewParams>();
  const profileId = useSelector((state: RootState) => state.user.profile?.id);
  const [protocol] = useProtocolReview({ protocolId: id as ID });
  const leadId = protocol?.review_and_approval?.assigned_ms;

  return !!leadId && !!profileId && String(leadId) === String(profileId);
}
