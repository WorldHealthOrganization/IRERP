import { IResponse } from '@/interface/api.interface';
import { IProtocolReviewer } from '@/interface/protocol.interface';
import useFetch from '@hooks/useFetch';
import useTranslation from '@hooks/useTranslation';
import { Switch } from '@mantine/core';

export default function ToggleCommentVisibility() {
  const { t } = useTranslation();

  const makeVisibleToSubmitterMutation = useFetch<
    'post',
    IResponse<IProtocolReviewer>
  >(`/protocols/toggle-comments/`, 'post');

  function handleSubmit() {
    try {
      const _payload = {};
      makeVisibleToSubmitterMutation.mutate(_payload);
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <>
      <Switch
        onChange={handleSubmit}
        disabled={makeVisibleToSubmitterMutation.isPending}
        label={t('protocolReview.tabs.review.comments.commentToggleLabel')}
      />
    </>
  );
}
