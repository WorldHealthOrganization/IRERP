import ProtocolReviewAside from './components/protocolReviewAside';
import ProtocolReviewHeader from './components/ProtocolReviewHeader';
import ProtocolReviewSidebar from './components/protocolReviewSidebar';
import ProtocolContent from './ProtocolContent';

export default function ProtocolReview() {
  return (
    <>
      <ProtocolReviewHeader />
      <ProtocolReviewSidebar />
      <ProtocolContent />
      <ProtocolReviewAside />
    </>
  );
}
