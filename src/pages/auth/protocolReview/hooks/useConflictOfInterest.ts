import { ProtocolReviewParams } from '@/interface/protocol.interface';
import useProtocolReview from '@/queries/protocolQuery';
import { useParams } from 'react-router-dom';
import useIsLeadSecretary from './useIsLeadSecretary';

export default function useConflictOfInterest() {
  const { id } = useParams<ProtocolReviewParams>();
  const [protocol] = useProtocolReview({ protocolId: id as ID });
  const isLead = useIsLeadSecretary();
  const coi = protocol?.coi;
  const canDeclare = !!coi?.can_declare && !coi?.no_eligible_member;

  return {
    iHaveCOI: !!coi?.i_have_coi,
    canDeclareAsConflicted: canDeclare && !!coi?.i_have_coi,
    canDeclareAsLead: canDeclare && !coi?.i_have_coi && isLead,
    noEligibleMember: !!coi?.can_declare && !!coi?.no_eligible_member,
    chairmanHasCOI: !!coi?.chairman_has_coi && isLead,
    declaration: coi?.declaration ?? null,
    actingSecretaryLeft: !!coi?.acting_secretary_left,
    canTakeOver: !!coi?.can_take_over,
  };
}
