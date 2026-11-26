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

export function ParticipantConsent() {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const { t } = useTranslation();

  const {
    form: { ethics },
  } = useSelector(selectProtocol);
  const [whoWillObtainOptions, { isLoading }] = useDropdownOptions({
    type: DropdownType.WHO_WILL_OBTAIN_CONSENT,
  });
  const visibilityPariticipantConsent =
    form.values.ethics?.consent_obtainers?.includes('OTHER');

  form.watch('ethics.consent_obtainers', ({ value }) => {
    if (!value?.includes('OTHER')) {
      form.setFieldValue('ethics.other_consent_obtainer', '');
    }
  });

  return (
    <>
      <ReduxFormField
        id="ethics.consent_obtainers"
        reduxState={ethics}
        reference="consent_obtainers"
        type="multi-select"
        withAsterisk
        label={
          <Translation tkey="protocols.steps.ethicsAndRisk.consentAndRisk.inputs.consentObtainer.label" />
        }
        loading={isLoading}
        data={whoWillObtainOptions?.concat({
          label: 'Other',
          value: 'OTHER',
          key: 'OTHER',
        })}
        placeholder={t(
          'protocols.steps.ethicsAndRisk.consentAndRisk.inputs.consentObtainer.placeholder',
        )}
        helperText={t(
          'protocols.steps.ethicsAndRisk.consentAndRisk.inputs.consentType.helperText',
        )}
        clearable
        {...form.getInputProps('ethics.consent_obtainers')}
      />
      {visibilityPariticipantConsent && (
        <ReduxFormField
          id="ethics.other_consent_obtainer"
          reduxState={ethics}
          reference="other_consent_obtainer"
          type="textarea"
          withAsterisk
          label={
            <Translation tkey="protocols.steps.ethicsAndRisk.consentAndRisk.inputs.consentObtainerSpecify.label" />
          }
          placeholder={t(
            'protocols.steps.ethicsAndRisk.consentAndRisk.inputs.consentObtainerSpecify.placeholder',
          )}
          {...form.getInputProps('ethics.other_consent_obtainer')}
        />
      )}
    </>
  );
}
