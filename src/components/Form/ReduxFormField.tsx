import { ProtocolFormParams } from '@/interface/protocol.interface';
import AddCommentButtons from '@components/ViewComponents/components/AddCommentButtons';
import useCommentForm from '@components/ViewComponents/hooks/useCommentForm';
import useFieldCommentMeta from '@hooks/comments/useFieldCommentMeta';
import { useParams } from 'react-router-dom';
import HelperText from './helperText';

import { Text } from '@mantine/core';
import FormElements, { TFormElements } from './Elements';
import ReduxFormFieldBase, {
  ReduxFormFieldProps,
} from './ReduxFields/ReduxFieldBase';

function ReduxFormFieldUnWrapped({
  reference,
  helperText,
  withAsterisk,
  ...props
}: ReduxFormFieldProps) {
  const { id, step } = useParams<ProtocolFormParams>();
  const commentMeta = useFieldCommentMeta(reference);
  const form = useCommentForm({
    protocol: id as ID,
    tab: step as string,
    field: reference,
  });

  return (
    <>
      <FormElements
        {...(props as TFormElements)}
        styles={{
          label: commentMeta.withComment
            ? {
                width: '100%',
              }
            : {},
        }}
        label={
          <AddCommentButtons
            label={
              <>
                {props?.label}
                <Text span c="red">
                  {withAsterisk ? ' *' : ''}
                </Text>
              </>
            }
            withComment={commentMeta.withComment}
            form={form}
            btnFor="form"
          />
        }
      />
      {helperText && <HelperText helperText={helperText} />}
    </>
  );
}

export default function ReduxFormField(props: ReduxFormFieldProps) {
  return (
    <ReduxFormFieldBase {...props}>
      <ReduxFormFieldUnWrapped {...props} />
    </ReduxFormFieldBase>
  );
}
