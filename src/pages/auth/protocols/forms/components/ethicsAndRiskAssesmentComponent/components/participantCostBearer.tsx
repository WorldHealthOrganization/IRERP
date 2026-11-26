import { PARTICIPANT_COST_BEARER_OPTIONS } from '@/constants/protocols';
import { IProtocolForm } from '@/interface/protocol.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormField from '@components/Form/ReduxFormField';
import Translation from '@components/Translation';
import useTranslation from '@hooks/useTranslation';
import { UseFormReturnType } from '@mantine/form';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import { useSelector } from 'react-redux';

const { useProtocolFormContext } = protocolForm;

export function ParticipantCostBearer() {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const { t } = useTranslation();

  const {
    form: { ethics },
  } = useSelector(selectProtocol);

  const shouldShowOtherInput = form
    .getValues()
    .ethics?.participant_cost_bearer?.includes('other');

  form.watch('ethics.participant_cost_bearer', ({ value }) => {
    if (!value?.includes('other')) {
      form.setFieldValue('ethics.other_participant_cost_bearer', '');
    }
  });
  return (
    <>
      <ReduxFormField
        reference="participant_cost_bearer"
        reduxState={ethics}
        id="ethics.participant_cost_bearer"
        type="multi-select"
        label={
          <Translation tkey="protocols.steps.ethicsAndRisk.paymnentConsemption.inputs.costBearer.label" />
        }
        description={
          <Translation tkey="protocols.steps.ethicsAndRisk.paymnentConsemption.inputs.costBearer.desc" />
        }
        placeholder={t(
          'protocols.steps.ethicsAndRisk.paymnentConsemption.inputs.costBearer.placeholder',
        )}
        helperText={t(
          'protocols.steps.ethicsAndRisk.consentAndRisk.inputs.consentType.helperText',
        )}
        clearable
        data={PARTICIPANT_COST_BEARER_OPTIONS}
        key={form.key('ethics.participant_cost_bearer')}
        {...form.getInputProps('ethics.participant_cost_bearer')}
        onChange={(value: string[]) => {
          let updatedValues = [...value];
          if (value?.pop() === 'not_applicable') {
            form.setFieldValue('ethics.participant_cost_bearer', [
              'not_applicable',
            ]);
            return;
          }
          updatedValues = updatedValues?.filter((v) => v !== 'not_applicable');
          form.setFieldValue('ethics.participant_cost_bearer', updatedValues);
        }}
      />
      {shouldShowOtherInput && (
        <>
          <ReduxFormField
            reference="other_participant_cost_bearer"
            reduxState={ethics}
            id="ethics.other_participant_cost_bearer"
            maxLength={255}
            type="text"
            label={
              <Translation tkey="protocols.steps.ethicsAndRisk.paymnentConsemption.inputs.costBearerSpecify.label" />
            }
            placeholder={t(
              'protocols.steps.ethicsAndRisk.paymnentConsemption.inputs.costBearerSpecify.placeholder',
            )}
            {...form.getInputProps('ethics.other_participant_cost_bearer')}
          />
        </>
      )}
    </>
  );
}
