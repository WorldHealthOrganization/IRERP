import {
  TWorkingStatusForm,
  workStatusFormSchema,
} from '@/validations/status.validation';
import FormGenerator, { TFieldSet } from '@components/Form';
import withForm from '@hocs/withForm';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import queryClient from '@libs/queryClient';
import { modals } from '@mantine/modals';
import { useMemo } from 'react';

function WorkingStatusCreate({ form }: PropsWithForm<TWorkingStatusForm>) {
  const fields: TFieldSet[] = useMemo(
    () => [
      {
        legend: '',
        fields: [
          {
            id: 'label',
            span: 6,
            type: 'text',
            label: 'Status',
            placeholder: 'Enter your Status',
            required: true,
          },
        ],
      },
    ],
    [],
  );

  return (
    <>
      <FormGenerator fields={fields} form={form} />
    </>
  );
}

export const CreateWorkingStatus = withForm<TWorkingStatusForm>({
  url: '/institution-working-status/',
  mode: 'uncontrolled',
  initialValues: {
    label: '',
  } as TWorkingStatusForm,
  validationSchema: workStatusFormSchema,

  postSubmissionOptions: {
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['/institution-working-status/'],
      });
      modals.closeAll();
    },
  },
  containerProps: { fluid: true, py: 'lg' },
  actionButtonsProps: {
    containerProps: {
      justify: 'center',
    },
    submitButtonProps: {
      w: { md: 150 },
    },
  },
})({ Component: WorkingStatusCreate });
