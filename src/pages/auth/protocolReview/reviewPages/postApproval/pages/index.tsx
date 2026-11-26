import { Container } from '@mantine/core';
import ProtocolReviewHeader from '@pages/auth/protocolReview/components/ProtocolReviewHeader';
import PostApprovalSidebar from '../layout/PostApprovalSidebar';
import PostApprovalContent from './PostApprovalContent';

export default function ProtocolReviewPostApproval() {
  return (
    <>
      <ProtocolReviewHeader type="post_approval" />
      <PostApprovalSidebar />
      <Container mx={0} px={0}>
        <PostApprovalContent />
      </Container>
    </>
  );
}
