import CommentIcon from '@/assets/components/CommentIcon';
import { CommentFormType } from '@/interface/comment.interface';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { useCommentContext } from '@components/ViewComponents/contexts/commentContext';
import useFieldComment from '@hooks/comments/useFieldComment';
import {
  Collapse,
  Group,
  Loader,
  Paper,
  Stack,
  Text,
  ThemeIcon,
} from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import { usePrevious } from '@mantine/hooks';
import useRole from '@pages/auth/protocolReview/hooks/useRole';
import { useParams } from 'react-router-dom';
import CommentBox from './CommentBox';
import CommentThread from './CommentThread';

export interface CommentProps {
  disabled?: boolean;
  commentsCount: number;
  form: UseFormReturnType<CommentFormType>;
  info: {
    field: string;
    page: string;
  };
  type?: 'form' | 'review';
  onSubmitComment?: () => void;
}

function Comments({
  commentsCount,
  info,
}: {
  commentsCount: number;
  info: { field: string; page: string; type: 'form' | 'review' };
}) {
  const { isCommentsOpen } = useCommentContext();
  const previousCommentsCount = usePrevious(commentsCount);

  const enabled = commentsCount > 0 && previousCommentsCount !== commentsCount;

  const [comments, { isLoading }] = useFieldComment(info.field, {
    enabled,
  });
  if (comments.length === 0) return <></>;
  return (
    <Collapse
      in={isCommentsOpen}
      transitionDuration={300}
      transitionTimingFunction="linear"
    >
      <Paper radius="xl" withBorder bg="transparent" p="xs">
        {isLoading && <Loader />}
        {comments.map((comment) => (
          <CommentThread
            key={comment.id}
            reference={info.field}
            comment={comment}
            level={0}
            type={info.type}
          />
        ))}
      </Paper>
    </Collapse>
  );
}

export default function Comment({
  commentsCount = 0,
  form,
  info,
  type = 'review',
  onSubmitComment,
}: CommentProps) {
  const { id } = useParams<ProtocolReviewParams>();
  const { toggleComments, isCommentBoxOpen, closeCommentBox } =
    useCommentContext();
  const [, permissions] = useRole(id, {
    type,
  });

  return (
    <Stack gap="xs">
      {commentsCount > 0 && (
        <Group gap="xs" onClick={toggleComments}>
          <ThemeIcon variant="subtle">
            <CommentIcon />
          </ThemeIcon>
          <Text component="button" type="button" fz="sm" c="orange.9">
            {commentsCount} comment{commentsCount > 1 ? 's' : ''}
          </Text>
        </Group>
      )}
      {permissions?.can_comment && (
        <Collapse
          in={isCommentBoxOpen}
          transitionDuration={300}
          transitionTimingFunction="linear"
        >
          <CommentBox
            form={form}
            onSubmitComment={onSubmitComment}
            onCancelComment={closeCommentBox}
          />
        </Collapse>
      )}
      <Comments commentsCount={commentsCount} info={{ ...info, type }} />
    </Stack>
  );
}
