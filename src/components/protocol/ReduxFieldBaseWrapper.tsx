import type { FieldCommentMeta } from '@hooks/comments/useFieldCommentMeta';
import { Box, rem } from '@mantine/core';

interface ReduxFieldBaseWrapperProps {
  meta: FieldCommentMeta;
}

export default function ReduxFieldBaseWrapper({
  meta,
  children,
}: React.PropsWithChildren<ReduxFieldBaseWrapperProps>) {
  const hasFieldComments = meta?.withComment && !!meta?.comments;
  const hasFieldFlagged = meta?.withFlagged;

  return (
    <Box
      {...(hasFieldComments && {
        m: rem(4),
        bg: 'blue.0',
      })}
      {...(hasFieldFlagged && {
        m: rem(4),
        bg: 'orange.0',
      })}
      className="rounded-lg "
    >
      {children}
    </Box>
  );
}
