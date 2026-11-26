import { DropdownType } from '@/interface/dropdown.interface';
import { IProtocolForm } from '@/interface/protocol.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormField from '@components/Form/ReduxFormField';
import Translation from '@components/Translation';
import useDropdownOptions from '@hooks/useDropdownOptions';
import useTranslation from '@hooks/useTranslation';
import { UseFormReturnType } from '@mantine/form';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import { useSelector } from 'react-redux';

const { useProtocolFormContext } = protocolForm;

export function ParticipantRiskLevel() {
  const { t } = useTranslation();

  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const {
    form: { ethics },
  } = useSelector(selectProtocol);
  const [riskAppliesOptions, { isLoading }] = useDropdownOptions({
    type: DropdownType.RISK_APPLIES,
  });
  const [participantRiskOptions, { data }] = useDropdownOptions({
    type: DropdownType.RISK_LEVEL_FOR_PARTICIPANTS,
  });

  const riskAppliedOptions = data?.data?.results
    ?.filter((option) => {
      if (
        [
          'minor-increase-over-minimal',
          'more-than-minor-increases-over-minimal',
        ].includes(option.key as string)
      )
        return true;
      return false;
    })
    .map((option) => String(option.id));

  const selectedRiskLevel =
    form.getValues().ethics?.participant_risk_level ?? '';
  const shouldShowRiskApplies = (riskAppliedOptions || []).includes(
    selectedRiskLevel,
  );

  form.watch('ethics.participant_risk_level', ({ value }) => {
    if (!(riskAppliedOptions || []).includes(String(value))) {
      form.setFieldValue('ethics.risk_applies_to', []);
    }
  });

  return (
    <>
      <ReduxFormField
        reference="participant_risk_level"
        reduxState={ethics}
        id="ethics.participant_risk_level"
        type="select"
        withAsterisk
        label={
          <Translation tkey="protocols.steps.ethicsAndRisk.consentAndRisk.inputs.anticipatedRisk.label" />
        }
        description={
          <Translation tkey="protocols.steps.ethicsAndRisk.consentAndRisk.inputs.anticipatedRisk.desc" />
        }
        // label=""
        placeholder={t(
          'protocols.steps.ethicsAndRisk.consentAndRisk.inputs.anticipatedRisk.placeholder',
        )}
        data={participantRiskOptions}
        loading={isLoading}
        {...form.getInputProps('ethics.participant_risk_level')}
      />
      {shouldShowRiskApplies && (
        <ReduxFormField
          reference="risk_applies_to"
          reduxState={ethics}
          withAsterisk
          id="ethics.risk_applies_to"
          type="multi-select"
          loading={isLoading}
          description={
            <Translation tkey="protocols.steps.ethicsAndRisk.consentAndRisk.inputs.identifiedRisk.desc" />
          }
          label={
            <Translation tkey="protocols.steps.ethicsAndRisk.consentAndRisk.inputs.identifiedRisk.label" />
          }
          placeholder={t(
            'protocols.steps.ethicsAndRisk.consentAndRisk.inputs.identifiedRisk.placeholder',
          )}
          helperText={t(
            'protocols.steps.ethicsAndRisk.consentAndRisk.inputs.identifiedRisk.helperText',
          )}
          clearable
          data={riskAppliesOptions}
          {...form.getInputProps('ethics.risk_applies_to')}
        />
      )}
    </>
  );
}
