import {
  CommentFormType,
  Comment as CommentType,
} from '@/interface/comment.interface';
import { ProtocolFormParams } from '@/interface/protocol.interface';
import FormElements from '@components/Form/Elements';
import { useCommentContext } from '@components/ViewComponents/contexts/commentContext';
import useCommentForm from '@components/ViewComponents/hooks/useCommentForm';
import useCommentMutation from '@hooks/comments/useCommentMutation';
import { commentOnFieldQueryOptions } from '@hooks/comments/useFieldComment';
import { commentsTotalOnPageQueryOptions } from '@hooks/comments/usePageTotalCommentCount';
import queryClient from '@libs/queryClient';
import { Button, Flex } from '@mantine/core';
import { useParams } from 'react-router-dom';

export default function CommentReply({
  reference,
  comment,
}: {
  reference: string;
  comment: CommentType;
}) {
  const { id, step } = useParams<ProtocolFormParams>();
  const { closeReplyBox } = useCommentContext();
  const form = useCommentForm({
    field: reference,
    tab: step as string,
    protocol: id as ID,
    thread: comment.id,
  });
  const commentMutation = useCommentMutation({
    mode: 'post',
    id: null,
  });

  function handleSubmit(values: CommentFormType) {
    commentMutation.mutate(values, {
      onSettled: () => {
        form.reset();
        closeReplyBox();
        queryClient.invalidateQueries(
          commentsTotalOnPageQueryOptions(id as ID),
        );
        queryClient.invalidateQueries(
          commentOnFieldQueryOptions(id as ID, reference, step as string, {
            enabled: true,
          }),
        );
      },
    });
  }

  return (
    <>
      <Flex direction="column" w="100%" gap="xs" my="sm">
        <FormElements
          flex={1}
          type="textarea"
          minRows={2}
          placeholder="Add a Reply"
          size="xs"
          resize="vertical"
          key={form.key('comment_text')}
          {...form.getInputProps('comment_text')}
        />
        <Flex gap="xs" align="center" justify="flex-end">
          <Button
            size="xs"
            variant="outline"
            color="red.7"
            type="button"
            onClick={() => {
              form.reset();
              closeReplyBox();
            }}
            disabled={commentMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            size="xs"
            type="button"
            onClick={(e) => {
              e.preventDefault();
              form.onSubmit(handleSubmit)();
            }}
            loading={commentMutation.isPending}
            disabled={commentMutation.isPending}
          >
            Send
          </Button>
        </Flex>
      </Flex>
    </>
  );
}
