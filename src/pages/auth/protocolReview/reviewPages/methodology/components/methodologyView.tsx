import { Card, Divider, rem } from '@mantine/core';
import ProtocolReviewPageTitle from '@pages/auth/protocolReview/components/ProtocolReviewPageTitle';
import PrimaryOutcome from './PrimaryOutcome';
import SecondaryOutcome from './SecondaryOutcome';
import DataDesciptionView from './dataDesciptionView';
import DataMonitoringView from './dataMonitoringView';
import StudyDesign from './studyDesign';

export default function MethodologyView() {
  return (
    <Card radius="xxl" bg="white" p={rem(24)}>
      <ProtocolReviewPageTitle titleTranslationKey="protocolReview.tabs.methodology.title" />
      <StudyDesign />
      <PrimaryOutcome />
      <Divider my="sm" />
      <SecondaryOutcome />
      <Divider my="xs" />
      <DataDesciptionView />
      <Divider my="sm" />
      <DataMonitoringView />
    </Card>
  );
}
