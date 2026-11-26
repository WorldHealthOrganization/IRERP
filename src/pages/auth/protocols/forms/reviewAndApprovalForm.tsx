import { ScrollRestoration } from 'react-router-dom';
import ReviewAndApprovalFields from './components/reviewAndApproval';

export default function ReviewAndApprovalForm() {
  // useProtocolId('review.protocol');
  return (
    <>
      <ScrollRestoration />
      <ReviewAndApprovalFields />
    </>
  );
}
