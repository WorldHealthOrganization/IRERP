import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import { Card, Divider, rem, Stack } from '@mantine/core';
import ProtocolReviewPageTitle from '@pages/auth/protocolReview/components/ProtocolReviewPageTitle';
import { useSelector } from 'react-redux';
import ConflictOfInterest from './conflictOfInterest';
import InformedConsent from './InformedConsent';
import ParticipantCategory from './participantCategory';
import ParticipantRisk from './participantRisk';
import PaymentAndCompensation from './PaymentAndCompensation';
import StudyProcedure from './studyProcedure';

export default function EthicsView() {
  const { ethics } = useSelector(selectProtocolReview);

  return (
    <Card radius="xxl" bg="white" p={rem(24)}>
      <Stack>
        <ProtocolReviewPageTitle titleTranslationKey="protocolReview.tabs.ethics.title" />
        <ParticipantCategory />
        <StudyProcedure />
        <Divider mt="sm" />
        <InformedConsent />
        <ParticipantRisk />
        {ethics.has_human_subjects?.value && <PaymentAndCompensation />}
        <ConflictOfInterest />
      </Stack>
    </Card>
  );
}
