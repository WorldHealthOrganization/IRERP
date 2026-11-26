import { IResponse } from '@/interface/api.interface';
import useFetch from '@hooks/useFetch';
import queryClient from '@libs/queryClient';
import { ActionIcon, Button, Group, rem, Stack, Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import { IconX } from '@tabler/icons-react';
import { useParams } from 'react-router-dom';

type Props = {
  fieldId: number | undefined;
};
const FollowUpsUpdateConfirmModal = (fieldId: Props) => {
  const { id } = useParams();

  const confirmFollowup = useFetch<'patch', IResponse<Record<string, unknown>>>(
    `/irc/followups/${fieldId?.fieldId}/?irc=${id}`,
    'patch',
    {
      onSuccess: async () => {
        queryClient.refetchQueries({
          queryKey: ['/followups/'],
        });
        modals.close('follow-ups-update-confirm-modal');
      },
    },
  );

  async function handleFollowUpConfirm() {
    await confirmFollowup.mutateAsync({
      status: 'resolved',
    });
  }
  return (
    <>
      <Stack gap={rem(2)}>
        <Group justify="space-between">
          <Text size="body_m" fw={500}>
            Ready to Confirm Updates?
          </Text>
          <ActionIcon
            variant="default"
            bg={'gray.1'}
            size={'sm'}
            onClick={() => modals.close('follow-ups-update-confirm-modal')}
          >
            <IconX size={16} color="gray" />
          </ActionIcon>
        </Group>
        <Text size="caption_l" c="dimmed" fw={400} mb={'md'}>
          All flagged issues have been updated.
        </Text>
        <Text size="caption_l" c="dimmed" fw={400} mb={rem(24)}>
          Once submitted, your updates will be sent to the Super Admin for
          review. You will be notified if further action is required.
        </Text>

        <Stack gap={rem(8)}>
          <Button
            size="sm"
            fs={'caption_l'}
            fw={500}
            loading={confirmFollowup.isPending}
            onClick={handleFollowUpConfirm}
          >
            Confirm Updates
          </Button>
          <Button
            variant="default"
            size="sm"
            fs={'caption_l'}
            fw={500}
            onClick={() => modals.close('follow-ups-update-confirm-modal')}
          >
            Go Back
          </Button>
        </Stack>
      </Stack>
    </>
  );
};

export default FollowUpsUpdateConfirmModal;
