import { PaymentSettingsForm } from '@/interface/paymentConfiguration.interface';
import FormElements from '@components/Form/Elements';
import { Grid, Text } from '@mantine/core';

import { UseFormReturnType } from '@mantine/form';

export default function ForeignStudentPayment({
  form,
}: {
  form: UseFormReturnType<PaymentSettingsForm>;
}) {
  return (
    <Grid>
      {form?.getValues()?.studentForeign?.map((researcher, index) => (
        <>
          <Grid.Col span={3}>
            <Text fz="body_s">{researcher?.condition}</Text>
          </Grid.Col>
          <Grid.Col span={3}>
            <FormElements
              type="number"
              placeholder="min amount"
              {...form.getInputProps(`studentForeign.${index}.min_amount`)}
            />
          </Grid.Col>
          <Grid.Col span={3}>
            <FormElements
              type="number"
              placeholder="max amount"
              {...form.getInputProps(`studentForeign.${index}.max_amount`)}
            />
          </Grid.Col>
          <Grid.Col span={3}>
            <FormElements
              type="number"
              placeholder={
                researcher?.is_percentage ? 'Fee in pct' : 'Fee in amount'
              }
              {...form.getInputProps(`studentForeign.${index}.fee_amount`)}
            />
          </Grid.Col>
        </>
      ))}
    </Grid>
  );
}
