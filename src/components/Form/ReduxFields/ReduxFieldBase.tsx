import { PROTOCOL_FORM_SUBMISSION_TYPE } from '@/constants/protocols';
import { FieldsMap } from '@/interface/fields.interface';
import { ProtocolFormParams } from '@/interface/protocol.interface';
import Comment from '@components/comment';
import ReduxFieldBaseWrapper from '@components/protocol/ReduxFieldBaseWrapper';
import CommentProvider, {
  useCommentContext,
} from '@components/ViewComponents/contexts/commentContext';
import useCommentForm from '@components/ViewComponents/hooks/useCommentForm';
import useCommentMutation from '@hooks/comments/useCommentMutation';
import useFieldCommentMeta from '@hooks/comments/useFieldCommentMeta';
import { commentOnFieldQueryOptions } from '@hooks/comments/useFieldComment';
import { commentsTotalOnPageQueryOptions } from '@hooks/comments/usePageTotalCommentCount';
import queryClient from '@libs/queryClient';
import { Skeleton, Stack } from '@mantine/core';
import { PropsWithChildren, ReactNode, Suspense } from 'react';
import { useParams } from 'react-router-dom';
import { TFormElements } from '../Elements';

type ReduxFormFieldBaseProps = {
  reference: string;
  reduxState: FieldsMap;
  helperText?: ReactNode;
  containerClassName?: string;
  withAsterisk?: boolean;
};
// No Prettify here: it maps over the element-props union and keeps only the
// properties common to all element types.
export type ReduxFormFieldProps = ReduxFormFieldBaseProps &
  Partial<TFormElements>;

function ReduxFormFieldBaseComponent({
  reference,
  children,
  containerClassName = '',
}: PropsWithChildren<ReduxFormFieldProps>) {
  const { id, step, type } = useParams<ProtocolFormParams>();
  const commentMeta = useFieldCommentMeta(reference);
  const { closeCommentBox, openComments } = useCommentContext();

  const form = useCommentForm({
    field: reference,
    tab: step as string,
    protocol: id as ID,
  });

  const commentMutation = useCommentMutation({
    mode: 'post',
    id: null,
  });

  return (
    <Suspense fallback={<Skeleton h={100} />}>
      <ReduxFieldBaseWrapper meta={commentMeta}>
        <Stack
          gap="xs"
          className={[
            'group hover:bg-[var(--mantine-color-gray-0)] rounded-[var(--mantine-radius-lg)] p-[--mantine-spacing-sm]',
            containerClassName,
          ].join(' ')}
        >
          {children}
          {type !== PROTOCOL_FORM_SUBMISSION_TYPE.INITIAL &&
            commentMeta.withComment && (
              <Comment
                form={form}
                commentsCount={commentMeta.comments}
                info={{ field: reference, page: step as string }}
                type="form"
                onSubmitComment={form.onSubmit((values) => {
                  form.setSubmitting(true);
                  commentMutation.mutate(values, {
                    onSettled: () => {
                      form.reset();
                      closeCommentBox();
                      queryClient.invalidateQueries(
                        commentsTotalOnPageQueryOptions(id as ID),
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
              />
            )}
        </Stack>
      </ReduxFieldBaseWrapper>
    </Suspense>
  );
}

export default function ReduxFormFieldBase(props: ReduxFormFieldBaseProps) {
  return (
    <CommentProvider>
      <ReduxFormFieldBaseComponent {...props} />
    </CommentProvider>
  );
}
