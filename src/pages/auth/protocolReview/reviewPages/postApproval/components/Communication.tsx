import FormElements from '@components/Form/Elements';
import MyAvatar from '@components/profile/MyAvatar';
import ProfileAvatar from '@components/profile/viewProfile';
import queryClient from '@libs/queryClient';
import {
  Button,
  Flex,
  Group,
  Paper,
  rem,
  Stack,
  Text,
  ThemeIcon,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { zodResolver } from '@utils/zodResolver';
import { IconCalendar, IconClock, IconMessage } from '@tabler/icons-react';
import dayjs from 'dayjs';
import z from 'zod';
import {
  postApprovalCommunicationsOptions,
  usePostApprovalCommunicationMutation,
} from '../hooks/usePostApprovalCommunications';
import {
  PostApprovalCommunication,
  PostApprovalCommunicationForm,
  PostApprovalReport,
} from '../protocolPostApproval.interface';

interface CommunicationProps {
  comments?: PostApprovalCommunication[];
  report: PostApprovalReport;
}

export default function Communication({
  comments,
  report,
}: CommunicationProps) {
  const form = useForm<PostApprovalCommunicationForm>({
    initialValues: {
      message: '',
      actionable_report: report.id,
    },
    validate: zodResolver(
      z.object({
        message: z.string().min(1, 'Comment is required'),
      }),
    ),
  });

  const communicationMutation = usePostApprovalCommunicationMutation();

  function handleCommunicationSubmit(values: PostApprovalCommunicationForm) {
    communicationMutation.mutate(values, {
      onSuccess() {
        form.reset();
        queryClient.invalidateQueries({
          queryKey: postApprovalCommunicationsOptions(report.id).queryKey,
        });
      },
    });
  }

  return (
    <Stack>
      <Group>
        <ThemeIcon variant="transparent" size="sm" fz="caption_l">
          <IconMessage />
        </ThemeIcon>
        <Text fz="body_s" fw={500}>
          Communication
        </Text>
      </Group>

      {!!comments?.length && (
        <Paper bg="gray.0" radius="md" p="md">
          {comments.map((comment) => (
            <Paper
              key={comment.id}
              radius="md"
              bg="gray.0"
              p="md"
              withBorder
              mb="xs"
            >
              <Stack gap="xs">
                <ProfileAvatar
                  userId={1}
                  size="sm"
                  name={comment.sender.fullname}
                  src={comment.sender.image}
                  additionalNameElement={
                    <Group fz={10} c="dimmed">
                      <Group gap={0}>
                        <ThemeIcon size="xs" c="dimmed" variant="transparent">
                          <IconCalendar size={10} />
                        </ThemeIcon>
                        {dayjs(comment.created_at).format(
                          import.meta.env.VITE_DATE_FORMAT,
                        )}
                      </Group>

                      <Group gap={0}>
                        <ThemeIcon size="xs" c="dimmed" variant="transparent">
                          <IconClock size={10} />
                        </ThemeIcon>
                        {dayjs(comment.created_at).format('hh:mm A')}
                      </Group>
                    </Group>
                  }
                />

                <Paper ml={32} bg="gray.1" p="xs" radius="md">
                  <Text fz="caption_l" c="dimmed">
                    {comment.message}
                  </Text>
                </Paper>
              </Stack>
            </Paper>
          ))}
        </Paper>
      )}

      <Flex
        component="form"
        gap="xs"
        direction="column"
        columnGap={rem(4)}
        w="full"
        justify="flex-end"
        // @ts-expect-error fix later
        onSubmit={form.onSubmit(handleCommunicationSubmit)}
      >
        <Group gap={rem(8)} justify="flex-start" align="flex-start">
          <MyAvatar />
          <FormElements
            type="textarea"
            className="grow"
            resize="vertical"
            minRows={1}
            placeholder="Add your reply/comment..."
            {...form.getInputProps('message')}
          />
        </Group>
        <Flex justify="flex-end">
          <Button size="sm" type="submit" w="fit-content">
            Send
          </Button>
        </Flex>
      </Flex>
    </Stack>
  );
}
