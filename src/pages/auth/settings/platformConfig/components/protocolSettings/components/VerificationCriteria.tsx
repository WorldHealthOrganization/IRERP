import { TProtocolSettingFormSchema } from '@/validations/platform.validation';
import FormElements from '@components/Form/Elements';
import Translation from '@components/Translation';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import { Stack, Text } from '@mantine/core';

export default function VerificationCriteria({
  form,
}: PropsWithForm<TProtocolSettingFormSchema>) {
  return (
    <Stack>
      <Text fz="body_s" fw={500}>
        <Translation tkey="protocolSetting.generalSetting.verificationCriteria.title" />
      </Text>
      <FormElements
        id="protocol_payment_required"
        type="switch"
        label={
          <Translation tkey="protocolSetting.generalSetting.verificationCriteria.protocolPayment.label" />
        }
        description={
          <Translation tkey="protocolSetting.generalSetting.verificationCriteria.protocolPayment.desc" />
        }
        {...form.getInputProps('protocol_payment_required', {
          type: 'checkbox',
        })}
      />
    </Stack>
  );
}
