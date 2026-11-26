import { IResponse } from '@/interface/api.interface';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { protocolReViewQueryOptions } from '@/queries/protocolQuery';
import FormElements from '@components/Form/Elements';
import useFetch from '@hooks/useFetch';
import queryClient from '@libs/queryClient';
import {
  ActionIcon,
  Button,
  Group,
  rem,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { Form, useForm } from '@mantine/form';
import { zodResolver } from '@utils/zodResolver';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import { IconX } from '@tabler/icons-react';
import { useParams } from 'react-router-dom';
import z from 'zod';

export type ProtocolActionModalProps = {
  type: 'withdrawn' | 'suspended' | 'terminated';
  title: string;
  desc: string;
};

export type ProtocolActionFormValues = {
  reason: string;
  status: 'withdrawn' | 'suspended' | 'terminated';
};

export default function ProtocolActionModal({
  type,
  title,
  desc,
}: ProtocolActionModalProps) {
  const { id } = useParams<ProtocolReviewParams>();

  const form = useForm<ProtocolActionFormValues>({
    initialValues: {
      reason: '',
      status: type,
    },
    validate: zodResolver(
      z.object({
        reason: z.string().min(1, { message: 'Reason is required!' }),
      }),
    ),
  });

  const modalAction = useFetch<'post', IResponse<ProtocolActionFormValues>>(
    `protocols/about/${id}/suspend`,
    'post',
    {
      onSuccess: () => {
        notifications.show({
          color: 'green',
          title: 'Success',
          message: 'Success done!',
        });
        queryClient.refetchQueries({
          queryKey: protocolReViewQueryOptions(id as ID).queryKey,
        });
        modals.close('protocol-action-modal');
      },
      onError: (error) => {
        notifications.show({
          color: 'red',
          title: 'Error',
          message: JSON.stringify(error.message),
        });
      },
    },
  );

  function handleSubmit(payload: ProtocolActionFormValues) {
    modalAction.mutate(payload);
  }

  return (
    <Stack gap={rem(24)}>
      <Stack gap={0}>
        <Group justify="space-between" align="flex-start" wrap="nowrap">
          <Title order={6} fw={600} textWrap="wrap">
            {title}
          </Title>
          <ActionIcon
            variant="subtle"
            bg="gray.1"
            c="gray"
            radius="lg"
            p={rem(4)}
            onClick={() => modals.close('protocol-action-modal')}
          >
            <IconX size={rem(16)} />
          </ActionIcon>
        </Group>
        <Text fz="body_s" c="dimmed" fw={400} w="90%" ta="left">
          {desc}
        </Text>
      </Stack>

      {/* <Alert
        variant="light"
        color="blue"
        title="Warning"
        p={rem(8)}
        fw={400}
        fz="caption_l"
        classNames={{
          icon: 'mr-2',
          body: 'gap-1',
        }}
        icon={<IconAlertTriangle />}
      >
        This cannot be undone. If you need to suspend activity instead, consider
        using the Suspension action.
      </Alert> */}

      <Form form={form} onSubmit={handleSubmit}>
        <Stack>
          <FormElements
            type="textarea"
            label="Reason"
            placeholder="Provide a detailed reason for this action..."
            {...form.getInputProps('reason')}
          />

          <Stack gap={rem(6)}>
            <Button bg="red.7" type="submit" size="sm" fw={500} fz="caption_l">
              Confirm
            </Button>
            <Button
              variant="light"
              size="sm"
              fw={500}
              fz="caption_l"
              type="button"
              onClick={() => {
                form.reset();
                modals.close('protocol-action-modal');
              }}
            >
              Cancel
            </Button>
          </Stack>
        </Stack>
      </Form>
    </Stack>
  );
}

export function handleOpenProtocolActionModal({
  ...props
}: ProtocolActionModalProps) {
  modals.open({
    modalId: 'protocol-action-modal',
    withCloseButton: false,
    size: rem(500),
    centered: true,
    children: <ProtocolActionModal {...props} />,
  });
}
