import { TPostApprovalReportForm } from '@/validations/protocol/postApproval.validation';
import FormElements from '@components/Form/Elements';
import { Center, rem, Stack } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import { IconCheck } from '@tabler/icons-react';
import { IProgressReportField } from '../../../protocolPostApproval.interface';

export default function ProgressReportDynamicFields({
  form,
  field,
  i,
}: {
  form: UseFormReturnType<TPostApprovalReportForm>;
  field: IProgressReportField;
  i: number;
}) {
  return (
    <>
      <Stack gap={rem(16)}>
        <FormElements
          id={`progress_reports.${i}.is_applicable`}
          type="segmented"
          label={field.label}
          description={field.sub_label}
          data={[
            {
              value: 'yes',
              label: (
                <Center style={{ gap: 10 }}>
                  Yes
                  {form.getValues().progress_reports?.[i].is_applicable ===
                    'yes' && <IconCheck />}
                </Center>
              ),
            },
            {
              value: 'no',
              label: (
                <Center style={{ gap: 10 }}>
                  No
                  {form.getValues().progress_reports?.[i].is_applicable ===
                    'no' && <IconCheck />}
                </Center>
              ),
            },
          ]}
          onChange={(v: string) => {
            form.setFieldValue(`progress_reports.${i}.is_applicable`, v);
            if (v === 'no') {
              form.setFieldValue(`progress_reports.${i}.description`, '');
            }
          }}
          // {...form.getInputProps(`progress_reports.${i}.is_applicable`)}
        />

        {form.getValues().progress_reports?.[i].is_applicable === 'yes' && (
          <FormElements
            type="textarea"
            id={`progress_reports.${i}.description`}
            label="Please explain the changes"
            placeholder={field.placeholder}
            {...form.getInputProps(`progress_reports.${i}.description`)}
          />
        )}
      </Stack>
    </>
  );
}
