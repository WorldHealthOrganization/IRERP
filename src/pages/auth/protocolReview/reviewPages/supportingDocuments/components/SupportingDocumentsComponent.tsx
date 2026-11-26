import { Card, rem, Stack } from '@mantine/core';
import ProtocolReviewPageTitle from '@pages/auth/protocolReview/components/ProtocolReviewPageTitle';
import SupplementryDocuments from './SupplementryDocuments';
import AdditionalDocuments from './additionalDocuments';
import MainProtocol from './mainProtocol';

export default function SupportingDocumentsComponent() {
  return (
    <Card radius="xxl" bg="white" p={rem(24)}>
      <ProtocolReviewPageTitle titleTranslationKey="protocolReview.tabs.supportingDocuments.title" />
      <Stack gap={rem(16)}>
        <MainProtocol />
        <SupplementryDocuments />
        <AdditionalDocuments />
      </Stack>
    </Card>
  );
}
