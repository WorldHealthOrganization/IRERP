import { TProtocolSettingFormSchema } from '@/validations/platform.validation';
import FormElements from '@components/Form/Elements';
import Translation from '@components/Translation';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import { Stack, Text } from '@mantine/core';

export default function ResearchTeamRequirement({
  form,
}: PropsWithForm<TProtocolSettingFormSchema>) {
  return (
    <Stack>
      <Text fz="body_s" fw={500}>
        <Translation tkey="protocolSetting.generalSetting.researchRequirement.title" />
      </Text>
      <FormElements
        id="required_national_pi"
        type="switch"
        label={
          <Translation tkey="protocolSetting.generalSetting.researchRequirement.nationalPi.label" />
        }
        description={
          <Translation tkey="protocolSetting.generalSetting.researchRequirement.nationalPi.desc" />
        }
        {...form.getInputProps('required_national_pi', { type: 'checkbox' })}
      />
      <FormElements
        id="required_national_supervisor_for_student_research"
        type="switch"
        label={
          <Translation tkey="protocolSetting.generalSetting.researchRequirement.nationalSupervisor.label" />
        }
        description={
          <Translation tkey="protocolSetting.generalSetting.researchRequirement.nationalSupervisor.label" />
        }
        {...form.getInputProps(
          'required_national_supervisor_for_student_research',
          {
            type: 'checkbox',
          },
        )}
      />
    </Stack>
  );
}
