import Translation from '@components/Translation';
import { Card, Divider, rem, Text } from '@mantine/core';
import ConflictOfInterestNotices from '@pages/auth/protocolReview/components/conflictOfInterest';
import SecretaryConflictNotice from '@pages/auth/protocolReview/components/SecretaryConflictNotice';
import ChairmanReviewSummary from './chairmanReviewSummary';
import useReviewSummary from './hooks/useReviewSummary';
import ReviewerReviewSummary from './reviewerReviewSummary';
import SecretaryReviewSummary from './secretaryReviewSummary';
import SiteSecretaryReviewSummary from './siteSecretaryReviewSummary';
import SubmitterReviewSummary from './submitterReviewSummary';

export default function ReviewSummary() {
  const {
    isSecretaryRole,
    isSubmitter,
    isReviewer,
    isChairman,
    isSiteSecretaryRole,
    hasConflictedSecretaryRole,
    hasDelegatedProtocolAdminRole,
  } = useReviewSummary();

  return (
    <Card radius="xxl" bg="white" p={{ base: 'md', sm: rem(24) }}>
      <Text fz="body_m" fw={500}>
        <Translation tkey="protocolReview.tabs.review.tabs.reviewSummary.title" />
      </Text>
      <Divider my={rem(16)} />
      {hasConflictedSecretaryRole && (
        <SecretaryConflictNotice audience="secretary" />
      )}
      {hasDelegatedProtocolAdminRole && (
        <SecretaryConflictNotice audience="protocol-admin" />
      )}
      <ConflictOfInterestNotices />
      {isSecretaryRole && <SecretaryReviewSummary />}
      {isSiteSecretaryRole && <SiteSecretaryReviewSummary />}
      {isReviewer && <ReviewerReviewSummary />}
      {isSubmitter && <SubmitterReviewSummary />}
      {isChairman && <ChairmanReviewSummary />}
    </Card>
  );
}
