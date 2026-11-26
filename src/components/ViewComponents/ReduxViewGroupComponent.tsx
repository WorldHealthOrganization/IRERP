import { type FieldsMap } from '@/interface/fields.interface';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { BoxProps } from '@mantine/core';
import { PropsWithChildren } from 'react';
import useFieldCommentMeta from '@hooks/comments/useFieldCommentMeta';
import { useParams } from 'react-router-dom';
import AddCommentButtons from './components/AddCommentButtons';
import useCommentForm from './hooks/useCommentForm';
import ReduxViewBase from './ReduxViewBase';

interface ViewGroupComponentProps extends BoxProps {
  label: React.ReactNode;
  reference: string;
  reduxState: FieldsMap;
}

export default function ReduxViewGroupComponent({
  reference,
  reduxState,
  label,
  children,
}: PropsWithChildren<ViewGroupComponentProps>) {
  const { id, step } = useParams<ProtocolReviewParams>();
  const commentMeta = useFieldCommentMeta(reference);
  const form = useCommentForm({
    protocol: id as ID,
    tab: step as string,
    field: reference,
  });

  return (
    <ReduxViewBase reference={reference} reduxState={reduxState}>
      <AddCommentButtons
        label={label}
        withComment={commentMeta.withComment}
        form={form}
      />
      {children}
    </ReduxViewBase>
  );
}

ReduxViewGroupComponent.displayName = 'ReduxViewGroupComponent';
