import { IResponseError } from '@/interface/api.interface';
import { RootState } from '@/redux/store';
import { ircQueryOption } from '@hooks/useIrc';
import cax from '@libs/cax';
import queryClient from '@libs/queryClient';
import { ActionIcon, Button, Group, rem, Stack, Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import { IconX } from '@tabler/icons-react';
import { useRolePermission } from '@utils/rolePermissions';
import toastError from '@utils/toastError';
import { AxiosError } from 'axios';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import { followUpsQueryOption } from '../../../../hooks/useFollowUps';

const FollowUpsUpdateSubmitModal = () => {
  const { id } = useParams();
  const [isSubmitting, setSubmitting] = useState(false);
  const { isSuperAdmin } = useRolePermission({ ircId: id });
  const irc = useSelector((state: RootState) => state.irc.myIrc);

  async function handleFollowUpSubmit() {
    try {
      setSubmitting(true);
      const res = await cax().get(`/irc/${id}/update-follow-up/`);

      if (res) {
        queryClient.refetchQueries(ircQueryOption(id as ID));

        queryClient.refetchQueries({
          queryKey: followUpsQueryOption({
            irc: id as ID,
            isSuperAdmin,
            isRenewal: irc?.under_renewal,
            options: { enabled: !!irc },
          }).queryKey,
        });

        queryClient.invalidateQueries({
          queryKey: ['/irc/activity-timelines/', `irc=${id}`],
          refetchType: 'all',
        });

        notifications.show({
          color: 'green',
          title: 'Your updates have been submitted for review!',
          message: 'You will be notified if further action is required.',
        });
        modals.close('follow-ups-update-submit-modal');
      }
    } catch (error) {
      toastError((error as AxiosError).response?.data as IResponseError);
    }
  }

  return (
    <>
      <Stack gap={rem(2)}>
        <Group justify="space-between">
          <Text size="body_m" fw={500}>
            Ready to Submit Updates?
          </Text>
          <ActionIcon
            variant="default"
            bg={'gray.1'}
            size={'sm'}
            onClick={() => modals.close('follow-ups-update-submit-modal')}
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
            loading={isSubmitting}
            disabled={isSubmitting}
            onClick={handleFollowUpSubmit}
          >
            Submit Updates
          </Button>
          <Button
            variant="default"
            size="sm"
            fs={'caption_l'}
            fw={500}
            onClick={() => modals.close('follow-ups-update-submit-modal')}
          >
            Go Back
          </Button>
        </Stack>
      </Stack>
    </>
  );
};

export default FollowUpsUpdateSubmitModal;
