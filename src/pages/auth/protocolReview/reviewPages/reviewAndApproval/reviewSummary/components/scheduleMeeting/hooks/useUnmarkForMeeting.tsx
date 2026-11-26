import { IResponse } from '@/interface/api.interface';
import { protocolReViewQueryOptions } from '@/queries/protocolQuery';
import useFetch from '@hooks/useFetch';
import useTranslation from '@hooks/useTranslation';
import queryClient from '@libs/queryClient';
import { Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import toastError from '@utils/toastError';

const PREFIX = 'protocolReview.tabs.review.tabs.reviewSummary.meeting.remove';

export default function useUnmarkForMeeting(protocolId: ID) {
  const { t } = useTranslation();
  const unmarkMutation = useFetch<'post', IResponse<{ detail: string }>>(
    `/protocols/about/${protocolId}/unmark-for-meeting/`,
    'post',
    { enabled: !!protocolId },
  );

  const openConfirm = () =>
    modals.openConfirmModal({
      title: t(`${PREFIX}.title`),
      labels: {
        confirm: t(`${PREFIX}.confirm`),
        cancel: t(`${PREFIX}.cancel`),
      },
      children: <Text fz="body_s">{t(`${PREFIX}.desc`)}</Text>,
      onConfirm: () =>
        unmarkMutation.mutate(
          {},
          {
            onSuccess: () =>
              queryClient.refetchQueries({
                queryKey: protocolReViewQueryOptions(protocolId).queryKey,
              }),
            onError: (err) => toastError(err?.error),
          },
        ),
    });

  return { openConfirm, isPending: unmarkMutation.isPending };
}
