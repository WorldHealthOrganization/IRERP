import {
  IListReponse,
  IResponse,
  IResponseError,
} from '@/interface/api.interface';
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
import { postApprovalReportsQueryOptions } from '../../../hooks/usePostApprovalReports';
import { PostApprovalReport } from '../../../protocolPostApproval.interface';

export default function NotificationLetterModal({
  reportData,
}: {
  reportData: PostApprovalReport;
}) {
  const id = reportData.id;
  const [decisionLetter, setDecisionLetter] = useState<string>('');
  const _decisionLetterQuery = useFetch<'get', IResponse<string>>(
    `/protocols/actionable-reports/${id}/letter-template/`,
    'get',
    {
      enabled: !!id,
    },
  );

  useEffect(() => {
    if (_decisionLetterQuery.data?.data) {
      setDecisionLetter(_decisionLetterQuery.data?.data);
    }
  }, [_decisionLetterQuery.data?.data]);

  const decisionLetterMutation = useFetch<'post', IListReponse<unknown>>(
    `/protocols/actionable-reports/${id}/complete/`,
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
          setTimeout(() => {
            queryClient.fetchQuery(
              postApprovalReportsQueryOptions(reportData?.report_type, {
                protocolId: reportData?.protocol,
                queryOptions: { enabled: !!reportData?.report_type },
              }),
            );
          }, 500);
          modals.close('notification-letter-modal');
        },
      });
    } catch (err) {
      toastError(err as IResponseError);
    }
  }

  return (
    <Stack gap={rem(16)}>
      <Group justify="space-between" w="full" wrap="nowrap">
        <Stack gap={0}>
          <Text fz="body_m" fw={500}>
            {t('postApproval.notificationLetter.modal.title')}
          </Text>
          <Text fz="caption_l" c="dimmed" fw={400}>
            {t('postApproval.notificationLetter.modal.desc')}
          </Text>
        </Stack>
        <ActionIcon
          variant="subtle"
          bg="gray.1"
          c="gray"
          radius="lg"
          p={rem(4)}
          onClick={() => modals.close('notification-letter-modal')}
        >
          <IconX size={rem(16)} />
        </ActionIcon>
      </Group>

      <FormElements
        type="rich-text"
        id="decision_letter"
        label={t('postApproval.notificationLetter.modal.inputs.label')}
        withToolbar
        minHeight={rem(400)}
        value={decisionLetter}
        maxHeight={120}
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
            onClick={() => modals.close('notification-letter-modal')}
            w="100%"
          >
            {t('postApproval.notificationLetter.modal.buttons.cancel')}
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
            {t('postApproval.notificationLetter.modal.buttons.submit')}
          </Button>
        </Grid.Col>
      </Grid>
    </Stack>
  );
}

export function handleOpenNotificationLetterModal(
  reportData: PostApprovalReport,
) {
  modals.open({
    modalId: 'notification-letter-modal',
    withCloseButton: false,
    size: rem(700),
    centered: true,
    children: <NotificationLetterModal reportData={reportData} />,
  });
}
