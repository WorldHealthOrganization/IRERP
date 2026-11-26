import { FieldsMap } from '@/interface/fields.interface';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { getReduxFormField } from '@components/Form/utils/reduxFormField.utils';
import useFieldCommentMeta from '@hooks/comments/useFieldCommentMeta';
import { useFieldHistoryContext } from '@pages/auth/protocolReview/contexts/fieldHistory';
import { useParams } from 'react-router-dom';
import ViewComponents, { type ViewComponentProps } from '.';
import AddCommentButtons from './components/AddCommentButtons';
import useCommentForm from './hooks/useCommentForm';
import ReduxViewBase from './ReduxViewBase';

type ReduxViewComponentBaseProps = {
  reference: string;
  reduxState: FieldsMap;
};

// Omit applied to each member of the view-props union; a plain Omit (or
// Prettify) would keep only the properties common to every view type.
type DistributiveOmit<U, K extends PropertyKey> = U extends unknown
  ? Omit<U, K>
  : never;

type ReduxViewComponentProps = ReduxViewComponentBaseProps &
  DistributiveOmit<ViewComponentProps, 'value'>;

export default function ReduxViewComponent({
  reference,
  reduxState,
  label,
  ...rest
}: ReduxViewComponentProps) {
  const { id, step } = useParams<ProtocolReviewParams>();
  const form = useCommentForm({
    protocol: id as ID,
    tab: step as string,
    field: reference,
  });
  const { showDiff } = useFieldHistoryContext();
  const field = getReduxFormField(reference, reduxState);
  const commentMeta = useFieldCommentMeta(reference);

  return (
    <ReduxViewBase reference={reference} reduxState={reduxState}>
      {/* @ts-expect-error no problem */}
      <ViewComponents
        {...rest}
        label={
          <AddCommentButtons
            label={label}
            withComment={commentMeta.withComment}
            form={form}
          />
        }
        value={field?.value}
        oldValue={field?.oldValue}
        diffState={showDiff}
      />
    </ReduxViewBase>
  );
}
