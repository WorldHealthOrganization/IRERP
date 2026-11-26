import { IProtocolForm } from '@/interface/protocol.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormField from '@components/Form/ReduxFormField';
import Translation from '@components/Translation';
import useTranslation from '@hooks/useTranslation';
import { Flex, InputLabel, rem, Stack } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import protocolFormContext from '@pages/auth/protocols/contexts/protocolFormContext';
import { ChangeEvent } from 'react';
import { useSelector } from 'react-redux';

const { useProtocolFormContext } = protocolFormContext;

export default function ReimbursementCommonFields() {
  const { t } = useTranslation();
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const {
    form: { ethics },
  } = useSelector(selectProtocol);

  return (
    <Stack>
      <ReduxFormField
        reference="compensation_plan_desc"
        reduxState={ethics}
        type="textarea"
        maxRows={5}
        label={
          <Translation tkey="protocols.steps.ethicsAndRisk.humanStudyDetails.inputs.compensationPlanDesc.label" />
        }
        placeholder={t(
          'protocols.steps.ethicsAndRisk.humanStudyDetails.inputs.compensationPlanDesc.placeholder',
        )}
        {...form.getInputProps('ethics.compensation_plan_description')}
      />

      <Stack gap={0}>
        <Flex justify="space-between" align="center" w="100%" px={rem(8)}>
          <InputLabel>
            <Translation tkey="protocols.steps.ethicsAndRisk.humanStudyDetails.inputs.compensationPlan.label" />
          </InputLabel>
          <ReduxFormField
            containerClassName="py-0"
            id="ethics.compensation_plan_not_applicable"
            reference="compensation_plan_not_applicable"
            reduxState={ethics}
            label="Not applicable"
            type="switch"
            checked={
              Boolean(
                form.getValues().ethics.compensation_plan_not_applicable,
              ) || false
            }
            key={form.key('ethics.compensation_plan_not_applicable')}
            onChange={(e: ChangeEvent<HTMLInputElement>) => {
              const val = e.target.checked;

              form.setFieldValue(
                'ethics.compensation_plan_not_applicable',
                val,
              );

              if (val) {
                form.setFieldValue('ethics.compensation_plan', []);
              }
            }}
          />
        </Flex>

        {!form.getValues().ethics?.compensation_plan_not_applicable && (
          <ReduxFormField
            reference="compensation_plan"
            reduxState={ethics}
            type="file"
            arrformat
            DropzoneProps={{
              accept: {
                'application/pdf': ___ACCEPTED_PDF_FILE_EXTENSIONS__,
                'application/msword': ___ACCEPTED_WORD_FILE_EXTENSIONS__,
              },
              multiple: true,
            }}
            classNames={{
              root: '!py-0 !my-0',
              label: '!hidden',
            }}
            containerClassName="!py-0 !my-0"
            {...form.getInputProps('ethics.compensation_plan')}
            buttonContent={
              <Translation tkey="protocols.steps.ethicsAndRisk.humanStudyDetails.inputs.compensationPlan.buttonLabel" />
            }
          />
        )}
      </Stack>
    </Stack>
  );
}
