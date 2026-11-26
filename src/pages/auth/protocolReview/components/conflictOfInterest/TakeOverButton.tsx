import { IResponseError } from '@/interface/api.interface';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { protocolReViewQueryOptions } from '@/queries/protocolQuery';
import Translation from '@components/Translation';
import useTranslation from '@hooks/useTranslation';
import cax from '@libs/cax';
import queryClient from '@libs/queryClient';
import { Button } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import toastError from '@utils/toastError';
import { AxiosError } from 'axios';
import { useState } from 'react';
import { useParams } from 'react-router-dom';

const TKEY = 'protocolReview.tabs.summary.conflictOfInterest';

export default function TakeOverButton() {
  const { t } = useTranslation();
  const { id } = useParams<ProtocolReviewParams>();
  const [loading, setLoading] = useState(false);

  async function handleTakeOver() {
    setLoading(true);
    try {
      await cax().get(`protocols/about/${id}/assign-to-me/`);
      notifications.show({
        color: 'green',
        title: 'Success!',
        message: t(`${TKEY}.takeOverSuccess`),
      });
      queryClient.invalidateQueries({
        queryKey: protocolReViewQueryOptions(id as ID).queryKey,
      });
    } catch (err) {
      toastError((err as AxiosError).response?.data as IResponseError);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      data-testid="coi-take-over"
      variant="filled"
      bg="orange.2"
      size="xs"
      c="orange.9"
      tt="none"
      loading={loading}
      onClick={handleTakeOver}
    >
      <Translation tkey={`${TKEY}.takeOverLabel`} />
    </Button>
  );
}
