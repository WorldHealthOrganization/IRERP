import { Card, Divider, rem } from '@mantine/core';
import ProtocolReviewPageTitle from '@pages/auth/protocolReview/components/ProtocolReviewPageTitle';
import AnticipatedDate from './anticipatedDate';
import CountriesOfRecruimentGroupFields from './CountriesOfRecruimentGroupFields';
import RecruitmentStatus from './recruitementStatus';
export default function ImplementationPlanView() {
  return (
    <Card radius="xxl" bg="white" p={rem(24)}>
      <ProtocolReviewPageTitle titleTranslationKey="protocolReview.tabs.implementationPlan.title" />
      <AnticipatedDate />
      <RecruitmentStatus />
      <Divider my="sm" />
      <CountriesOfRecruimentGroupFields />
    </Card>
  );
}
