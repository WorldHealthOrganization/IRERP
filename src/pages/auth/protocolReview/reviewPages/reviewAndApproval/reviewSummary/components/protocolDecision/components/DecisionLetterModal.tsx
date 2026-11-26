import {
  IListReponse,
  IResponse,
  IResponseError,
} from '@/interface/api.interface';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import useProtocolReview, {
  protocolReViewQueryOptions,
} from '@/queries/protocolQuery';
import FormElements from '@components/Form/Elements';
import useFetch from '@hooks/useFetch';
import queryClient from '@libs/queryClient';
import {
  ActionIcon,
  Button,
  Grid,
  Group,
  rem,
  Stack,
  Text,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { IconX } from '@tabler/icons-react';
import toastError from '@utils/toastError';
import { t } from '@utils/translation';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

export default function DecisionLetterModal() {
  const { id } = useParams<ProtocolReviewParams>();
  const [decisionLetter, setDecisionLetter] = useState<string>('');
  const [protocolData, { isLoading }] = useProtocolReview({
    protocolId: id as ID,
  });

  const canFetchDecisionLetter =
    !!id && !isLoading && !!protocolData && !protocolData.about.decision_letter;

  const _decisionLetterQuery = useFetch<'get', IResponse<string>>(
    `/protocols/about/${id}/decision-letter-template/`,
    'get',
    {
      enabled: canFetchDecisionLetter,
    },
  );

  useEffect(() => {
    if (protocolData.about.decision_letter) {
      setDecisionLetter(protocolData.about.decision_letter);
    } else {
      setDecisionLetter(_decisionLetterQuery.data?.data || '');
    }
  }, [_decisionLetterQuery.data?.data, isLoading]);

  const decisionLetterMutation = useFetch<'post', IListReponse<unknown>>(
    `/protocols/about/${id}/decision-letter/`,
    'post',
    {
      enabled: !!id,
    },
  );

  function handleSubmit() {
    try {
      const _payload = {
        decision_letter: decisionLetter,
      };
      decisionLetterMutation.mutate(_payload, {
        onSuccess: () => {
          queryClient.refetchQueries({
            queryKey: protocolReViewQueryOptions(id as ID).queryKey,
          });
          modals.close('decision-letter-modal');
        },
      });
    } catch (err) {
      toastError(err as IResponseError);
    }
  }

  return (
    <Stack gap={rem(16)} mah={rem(800)}>
      <Group justify="space-between" w="full">
        <Stack gap={0}>
          <Text fz="body_m" fw={500}>
            {t(
              'protocolReview.tabs.review.tabs.reviewSummary.decision.modal.title',
            )}
          </Text>
          <Text fz="caption_l" c="dimmed" fw={400}>
            {t(
              'protocolReview.tabs.review.tabs.reviewSummary.decision.modal.desc',
            )}
          </Text>
        </Stack>
        <ActionIcon
          variant="subtle"
          bg="gray.1"
          c="gray"
          radius="lg"
          p={rem(4)}
          onClick={() => modals.close('decision-letter-modal')}
        >
          <IconX size={rem(16)} />
        </ActionIcon>
      </Group>

      <FormElements
        type="rich-text"
        id="decision_letter"
        label="Decision Letter"
        withToolbar
        minHeight={rem(400)}
        maxHeight={rem(455)}
        value={decisionLetter}
        onChange={(v: string) => setDecisionLetter(v)}
      />

      <Grid w="full" gutter={rem(8)}>
        <Grid.Col span={6}>
          <Button
            variant="default"
            fw={500}
            fz="caption_l"
            type="button"
            size="sm"
            onClick={() => modals.close('decision-letter-modal')}
            w="100%"
          >
            {t(
              'protocolReview.tabs.review.tabs.reviewSummary.decision.modal.cancelButtonLabel',
            )}
          </Button>
        </Grid.Col>
        <Grid.Col span={6}>
          <Button
            variant="filled"
            fw={500}
            fz="caption_l"
            type="button"
            size="sm"
            w="100%"
            onClick={() => handleSubmit()}
            disabled={decisionLetterMutation.isPending}
          >
            {t(
              'protocolReview.tabs.review.tabs.reviewSummary.decision.modal.submitButtonLabel',
            )}
          </Button>
        </Grid.Col>
      </Grid>
    </Stack>
  );
}

export function handleOpenDecisionLetterModal() {
  modals.open({
    modalId: 'decision-letter-modal',
    withCloseButton: false,
    size: rem(700),
    centered: true,
    children: <DecisionLetterModal />,
  });
}
