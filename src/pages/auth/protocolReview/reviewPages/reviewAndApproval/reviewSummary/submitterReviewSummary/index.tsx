import ProtocolStatusBase from '../../../components/protocolStatus/ProtocolStatusBase';
import DecisionLetterView from '../components/protocolDecision/components/DecisionLetterView';
import SubmitterScreeningContent from './ScreeningContent';

export default function SubmitterReviewSummary() {
  return (
    <ProtocolStatusBase
      screeningContent={<SubmitterScreeningContent />}
      approvedContent={
        <DecisionLetterView title="Final decision letter of this protocol" />
      }
    />
  );
}
