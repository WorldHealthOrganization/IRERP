import { IListReponse } from '@/interface/api.interface';
import {
  IProtocolHistory,
  ProtocolReviewParams,
} from '@/interface/protocol.interface';
import useFetch from '@hooks/useFetch';
import useTranslation from '@hooks/useTranslation';
import { Card, Text } from '@mantine/core';
import { isEmptyArray } from '@utils/array.utils';
import { useParams } from 'react-router-dom';
import MainProtocolTable from './components/MainProtocolTable';

export default function MainProtocol() {
  const { t } = useTranslation();
  const { id } = useParams<ProtocolReviewParams>();
  const mainProtocolQueryResult = useFetch<
    'get',
    IListReponse<IProtocolHistory>
  >(`/protocols/history/`, 'get', {}, `protocol=${id}`);
  const mainProtocols = mainProtocolQueryResult?.data?.data?.results || [];

  if (isEmptyArray(mainProtocols)) return;
  return (
    <Card radius="lg" bg="gray.0">
      <Text fz="caption_l" fw={500}>
        {t('protocolReview.tabs.supportingDocuments.mainProtocol.title')}
      </Text>
      <MainProtocolTable data={mainProtocols} />
    </Card>
  );
}
