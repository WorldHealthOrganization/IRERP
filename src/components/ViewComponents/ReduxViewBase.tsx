import { FieldsMap } from '@/interface/fields.interface';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import Comment from '@components/comment';
import { FormValues } from '@hocs/withForm/devTools/FormValues';
import useCommentMutation from '@hooks/comments/useCommentMutation';
import useFieldCommentMeta from '@hooks/comments/useFieldCommentMeta';
import { commentOnFieldQueryOptions } from '@hooks/comments/useFieldComment';
import { commentsTotalOnPageQueryOptions } from '@hooks/comments/usePageTotalCommentCount';
import queryClient from '@libs/queryClient';
import { Stack } from '@mantine/core';
import { protocolCommentQueryOptions } from '@pages/auth/protocolReview/hooks/useProtocolComments';
import useRole from '@pages/auth/protocolReview/hooks/useRole';
import { PropsWithChildren, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import ReduxFieldBaseWrapper from '../protocol/ReduxFieldBaseWrapper';
import CommentProvider, { useCommentContext } from './contexts/commentContext';
import useCommentForm from './hooks/useCommentForm';

type ReduxViewComponentBaseProps = {
  reference: string;
  reduxState: FieldsMap;
};

type ReduxViewComponentProps = Prettify<ReduxViewComponentBaseProps>;

function ReduxViewBaseComponent({
  reference,
  children,
}: PropsWithChildren<ReduxViewComponentProps>) {
  const { id, step } = useParams<ProtocolReviewParams>();
  const { closeCommentBox, openComments } = useCommentContext();
  const [, permission] = useRole();
  const form = useCommentForm({
    protocol: id as ID,
    tab: step as string,
    field: reference,
  });
  const commentMutation = useCommentMutation({
    mode: 'post',
    id: null,
  });

  const commentMeta = useFieldCommentMeta(reference);
  const [searchParams] = useSearchParams();
  const isDefaultOpen = searchParams.get('review_submitted');
  useEffect(() => {
    if (isDefaultOpen) {
      openComments();
    }
  }, [isDefaultOpen]);

  return (
    <ReduxFieldBaseWrapper meta={commentMeta}>
      <Stack
        component="form"
        // @ts-expect-error - fix later
        onSubmit={form.onSubmit((values) => {
          form.setSubmitting(true);
          commentMutation.mutate(values, {
            onSettled: () => {
              form.reset();
              closeCommentBox();
              queryClient.invalidateQueries(
                commentsTotalOnPageQueryOptions(id as ID),
              );
              queryClient.invalidateQueries(
                protocolCommentQueryOptions(id as ID),
              );
              queryClient
                .invalidateQueries({
                  queryKey: commentOnFieldQueryOptions(
                    id as ID,
                    reference,
                    step as string,
                    { enabled: true },
                  ).queryKey,
                })
                .then(() => {
                  openComments();
                });
            },
          });
          form.setSubmitting(false);
        })}
        gap={0}
        p="xs"
        className="group hover:bg-[var(--mantine-color-gray-1)] rounded-[var(--mantine-radius-lg)]"
      >
        {children}

        {commentMeta.withComment && permission.can_read_comment && (
          <>
            <Comment
              commentsCount={commentMeta.comments}
              form={form}
              info={{
                field: reference,
                page: step as string,
              }}
            />
            <FormValues form={form} mode="controlled" formState={{}} />
          </>
        )}
      </Stack>
    </ReduxFieldBaseWrapper>
  );
}

export default function ReduxViewBase(
  props: PropsWithChildren<ReduxViewComponentProps>,
) {
  return (
    <CommentProvider>
      <ReduxViewBaseComponent {...props} />
    </CommentProvider>
  );
}
