import { DropdownType } from '@/interface/dropdown.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormGroupField from '@components/Form/ReduxFields/ReduxFormGroupField';
import ReduxFormField from '@components/Form/ReduxFormField';
import Translation from '@components/Translation';
import useDropdownOptions from '@hooks/useDropdownOptions';
import useTranslation from '@hooks/useTranslation';
import { Paper, Text } from '@mantine/core';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import { useSelector } from 'react-redux';
import { __HAS_INFORMED_CONSENT__ } from '../../../../../../../../constants';
import { LanguageOfConsent } from './languageOfConsent';
import { ParticipantConsent } from './participantConsent';

const { useProtocolFormContext } = protocolForm;

export function TypeOfConsent() {
  const form = useProtocolFormContext();
  const { t } = useTranslation();

  const {
    form: { ethics },
  } = useSelector(selectProtocol);
  form.watch(
    'ethics.has_informed_consent',
    ({ value }: { value: string | boolean }) => {
      if (value !== 'yes_required') {
        form.setFieldValue('ethics.type_of_consents', []);
        form.setFieldValue('ethics.consent_obtainers', []);
        form.setFieldValue('ethics.language_of_consent', []);
        form.setFieldValue('ethics.other_consent_obtainer', '');
        form.setFieldValue('ethics.other_lamguage', []);
      }
      if (value !== 'waiver') {
        form.setFieldValue('ethics.consent_description', '');
      }
      if (value !== 'not_required') {
        form.setFieldValue('ethics.consent_description', '');
      }
    },
  );
  const [typeOfConsentOptions, { isLoading }] = useDropdownOptions({
    type: DropdownType.INFORMED_CONSENT,
  });

  return (
    <>
      {form.getValues().ethics?.has_human_subjects == 'yes' && (
        <>
          <ReduxFormGroupField reference="informed_consent" reduxState={ethics}>
            <Text fz="body_m" fw={600} pt="xs">
              <Translation tkey="protocols.steps.ethicsAndRisk.consentAndRisk.inputs.consentType.title" />
            </Text>
            <Paper bg="gray.0" p="md" my="sm">
              <ReduxFormField
                reference="has_informed_consent"
                reduxState={ethics}
                id="ethics.has_informed_consent"
                type="select"
                withAsterisk
                description={t(
                  'protocols.steps.ethicsAndRisk.consentAndRisk.inputs.consentType.desc',
                )}
                loading={isLoading}
                data={__HAS_INFORMED_CONSENT__}
                label="Is informed consent required?"
                placeholder={t(
                  'protocols.steps.ethicsAndRisk.consentAndRisk.inputs.consentType.placeholder',
                )}
                {...form.getInputProps('ethics.has_informed_consent')}
              />
              {form.getValues().ethics?.has_informed_consent ===
                'yes_required' && (
                <>
                  <ReduxFormField
                    reference="type_of_consents"
                    reduxState={ethics}
                    id="ethics.type_of_consents"
                    type="multi-select"
                    withAsterisk
                    description={t(
                      'protocols.steps.ethicsAndRisk.consentAndRisk.inputs.consentType.desc',
                    )}
                    loading={isLoading}
                    label={
                      <Translation tkey="protocols.steps.ethicsAndRisk.consentAndRisk.inputs.consentType.label" />
                    }
                    placeholder={t(
                      'protocols.steps.ethicsAndRisk.consentAndRisk.inputs.consentType.placeholder',
                    )}
                    helperText={t(
                      'protocols.steps.ethicsAndRisk.consentAndRisk.inputs.consentType.helperText',
                    )}
                    data={typeOfConsentOptions}
                    clearable
                    {...form.getInputProps('ethics.type_of_consents')}
                  />
                  <ParticipantConsent />
                  <LanguageOfConsent />
                  <ReduxFormField
                    reference="consent_document"
                    reduxState={ethics}
                    id="ethics.consent_document"
                    arrformat
                    type="file"
                    label={
                      <Translation tkey="protocols.steps.ethicsAndRisk.humanStudyDetails.inputs.consentDocument.label" />
                    }
                    containerClassName="!my-0 !py-0"
                    DropzoneProps={{
                      accept: {
                        'application/pdf': ___ACCEPTED_PDF_FILE_EXTENSIONS__,
                        'application/msword':
                          ___ACCEPTED_WORD_FILE_EXTENSIONS__,
                      },
                      multiple: true,
                    }}
                    {...form.getInputProps('ethics.consent_document')}
                    buttonContent={
                      <Translation tkey="protocols.steps.ethicsAndRisk.humanStudyDetails.inputs.compensationPlan.buttonLabel" />
                    }
                  />
                  <ReduxFormField
                    reference="consent_document_in_local_language"
                    reduxState={ethics}
                    id="ethics.consent_document_in_local_language"
                    arrformat
                    type="file"
                    label={
                      <Translation tkey="protocols.steps.ethicsAndRisk.humanStudyDetails.inputs.consentDocumentInLocalLanguage.label" />
                    }
                    description={t(
                      'protocols.steps.ethicsAndRisk.humanStudyDetails.inputs.consentDocumentInLocalLanguage.desc',
                    )}
                    DropzoneProps={{
                      accept: {
                        'application/pdf': ___ACCEPTED_PDF_FILE_EXTENSIONS__,
                        'application/msword':
                          ___ACCEPTED_WORD_FILE_EXTENSIONS__,
                      },
                      multiple: true,
                    }}
                    {...form.getInputProps(
                      'ethics.consent_document_in_local_language',
                    )}
                    buttonContent={
                      <Translation tkey="protocols.steps.ethicsAndRisk.humanStudyDetails.inputs.compensationPlan.buttonLabel" />
                    }
                  />
                </>
              )}
              {form.getValues().ethics?.has_informed_consent ===
                'not_applicable' && (
                <ReduxFormField
                  reference="consent_description"
                  reduxState={ethics}
                  withAsterisk
                  placeholder="type here..."
                  id="ethics.consent_description"
                  label={
                    <Translation tkey="protocols.steps.ethicsAndRisk.consentAndRisk.inputs.notApplicable.label" />
                  }
                  type="text"
                  {...form.getInputProps('ethics.consent_description')}
                />
              )}
              {form.getValues().ethics?.has_informed_consent === 'waiver' && (
                <ReduxFormField
                  reference="consent_description"
                  reduxState={ethics}
                  withAsterisk
                  placeholder="type here..."
                  id="ethics.consent_description"
                  label={
                    <Translation tkey="protocols.steps.ethicsAndRisk.consentAndRisk.inputs.waiver.label" />
                  }
                  type="text"
                  {...form.getInputProps('ethics.consent_description')}
                />
              )}
            </Paper>
          </ReduxFormGroupField>
        </>
      )}
    </>
  );
}
