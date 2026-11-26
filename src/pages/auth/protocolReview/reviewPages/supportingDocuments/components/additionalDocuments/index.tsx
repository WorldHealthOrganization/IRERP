import { ProtocolReviewParams } from '@/interface/protocol.interface';
import useProtocolReview from '@/queries/protocolQuery';
import useTranslation from '@hooks/useTranslation';
import { Card, Text } from '@mantine/core';
import { isEmptyArray } from '@utils/array.utils';
import { useParams } from 'react-router-dom';
import AdditionalDocumentTable from './components/AdditionalDocumentTable';

export default function AdditionalDocuments() {
  const { t } = useTranslation();
  const { id } = useParams<ProtocolReviewParams>();
  const [protocolData] = useProtocolReview({
    protocolId: id as ID,
  });
  const additionalDocuments =
    protocolData?.supporting_documents?.additional_documents || [];

  if (isEmptyArray(additionalDocuments)) return;
  return (
    <Card radius="lg" bg="gray.0">
      <Text fz="caption_l" fw={500}>
        {t('protocolReview.tabs.supportingDocuments.additionalDocuments.title')}
      </Text>
      <AdditionalDocumentTable data={additionalDocuments} />
    </Card>
  );
}
