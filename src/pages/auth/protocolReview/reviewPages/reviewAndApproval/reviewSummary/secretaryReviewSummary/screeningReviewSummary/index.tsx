import { ROLES } from '@/constants/protocols';
import useRole from '@pages/auth/protocolReview/hooks/useRole';
import AssistentSecretaryScreeningReviewSummary from './components/AssistentSecretaryScreeningReviewSummary';
import LeadScreeningSummary from './components/leadScreening';

export default function SecretaryScreeningReviewSummary() {
  const [currentRole] = useRole();
  if (currentRole === ROLES.ASSISTANT_SECRETARY) {
    return <AssistentSecretaryScreeningReviewSummary />;
  }
  return <LeadScreeningSummary />;
}
