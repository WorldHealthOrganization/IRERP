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

export function LanguageOfConsent() {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const { t } = useTranslation();

  const {
    form: { ethics },
  } = useSelector(selectProtocol);
  const [languageOfTheConsentOptions] = useDropdownOptions({
    type: DropdownType.LANGUAGE_OF_THE_CONSENT_FORM,
  });
  const visibilityLanguageOfConsent =
    form.values.ethics?.language_of_consent?.includes('OTHER');

  form.watch('ethics.language_of_consent', ({ value }) => {
    if (!value?.includes('OTHER')) {
      form.setFieldValue('ethics.other_language', '');
    }
  });

  return (
    <>
      <ReduxFormField
        id="ethics.language_of_consent"
        reduxState={ethics}
        reference="language_of_consent"
        type="multi-select"
        withAsterisk
        label={
          <Translation tkey="protocols.steps.ethicsAndRisk.consentAndRisk.inputs.consentLanguage.label" />
        }
        data={languageOfTheConsentOptions?.concat({
          label: 'Other',
          value: 'OTHER',
          key: 'OTHER',
        })}
        clearable
        placeholder={t(
          'protocols.steps.ethicsAndRisk.consentAndRisk.inputs.consentLanguage.placeholder',
        )}
        description={t(
          'protocols.steps.ethicsAndRisk.consentAndRisk.inputs.consentLanguage.desc',
        )}
        helperText={t(
          'protocols.steps.ethicsAndRisk.consentAndRisk.inputs.consentType.helperText',
        )}
        {...form.getInputProps('ethics.language_of_consent')}
      />
      {visibilityLanguageOfConsent && (
        <ReduxFormField
          id="ethics.other_language"
          reduxState={ethics}
          reference="other_language"
          type="text"
          maxLength={255}
          label={
            <Translation tkey="protocols.steps.ethicsAndRisk.consentAndRisk.inputs.additionalLanguage.label" />
          }
          // data={['English', 'Local Language', 'Other']}
          placeholder={t(
            'protocols.steps.ethicsAndRisk.consentAndRisk.inputs.additionalLanguage.placeholder',
          )}
          {...form.getInputProps('ethics.other_language')}
        />
      )}
    </>
  );
}
