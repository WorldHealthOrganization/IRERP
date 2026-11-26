import useFetch from '@/hooks/useFetch';
import { IResponse } from '@/interface/api.interface';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { Button, Card, HoverCard, Text } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { IconSend } from '@tabler/icons-react';
import { useParams } from 'react-router-dom';

export default function NotifySecretaryButton() {
  const { id } = useParams<ProtocolReviewParams>();
  const notifySecretaryMutation = useFetch<'post', IResponse<unknown>>(
    `/protocols/about/${id}/notify-secretary/`,
    'post',
    {
      onSuccess: () => {
        showNotification({
          title: 'Success',
          message:
            'The Lead Secretary has been notified to proceed with the review.',
          color: 'green',
        });
      },
    },
  );

  return (
    <HoverCard width={280} position="top" withArrow shadow="md">
      <HoverCard.Target>
        <Button
          variant="light"
          w="fit-content"
          fw={500}
          fz="caption_l"
          type="button"
          leftSection={<IconSend size={16} stroke={1.75} />}
          loading={notifySecretaryMutation.isPending}
          onClick={() => notifySecretaryMutation.mutate({})}
        >
          Notify Lead Secretary to Proceed with Review
        </Button>
      </HoverCard.Target>
      <HoverCard.Dropdown p={0} m={0}>
        <Card radius="sm" withBorder={false} p="xs">
          <Text fz="caption_s" c="dimmed" fw={400}>
            Tells the Lead Secretary that you have gone through the completed
            reviews and added your comments, so they can take the protocol
            decision. Make sure your comments are complete before notifying.
          </Text>
        </Card>
      </HoverCard.Dropdown>
    </HoverCard>
  );
}
