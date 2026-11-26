import { FieldsMap } from '@/interface/fields.interface';
import { ProtocolFormParams } from '@/interface/protocol.interface';
import AddCommentButtons from '@components/ViewComponents/components/AddCommentButtons';
import useCommentForm from '@components/ViewComponents/hooks/useCommentForm';
import useFieldCommentMeta from '@hooks/comments/useFieldCommentMeta';
import { rem, Stack } from '@mantine/core';
import type { PropsWithChildren, ReactNode } from 'react';
import { useParams } from 'react-router-dom';
import ReduxFormFieldBase from './ReduxFieldBase';

type ReduxFormFieldProps = {
  reference: string;
  reduxState: FieldsMap;
  label?: ReactNode;
};

function ReduxFormGroupFieldUnWrapped({
  reference,
  reduxState: _reduxState,
  ...props
}: PropsWithChildren<ReduxFormFieldProps>) {
  const { id, step } = useParams<ProtocolFormParams>();
  const commentMeta = useFieldCommentMeta(reference);
  const form = useCommentForm({
    protocol: id as ID,
    tab: step as string,
    field: reference,
  });
  return (
    <>
      <AddCommentButtons
        label={props?.label}
        withComment={commentMeta.withComment}
        form={form}
        btnFor="form"
      />
      {props.children}
    </>
  );
}

export default function ReduxFormGroupField(
  props: PropsWithChildren<ReduxFormFieldProps>,
) {
  return (
    <ReduxFormFieldBase {...props}>
      <Stack mb={rem(16)} gap={0}>
        <ReduxFormGroupFieldUnWrapped {...props} />
      </Stack>
    </ReduxFormFieldBase>
  );
}
