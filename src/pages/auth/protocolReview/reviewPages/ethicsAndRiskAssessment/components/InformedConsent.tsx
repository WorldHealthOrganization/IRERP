import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import Translation from '@components/Translation';
import ReduxViewComponent from '@components/ViewComponents/ReduxViewComponent';
import ReduxViewGroupComponent from '@components/ViewComponents/ReduxViewGroupComponent';
import useTranslation from '@hooks/useTranslation';
import { Paper, Stack, Text } from '@mantine/core';
import { useSelector } from 'react-redux';

export default function InformedConsent() {
  const { t } = useTranslation();
  const { ethics } = useSelector(selectProtocolReview);

  return (
    <>
      {ethics?.has_human_subjects?.value && (
        <ReduxViewGroupComponent
          label={
            <Text fz="body_s" fw={500}>
              <Translation tkey="protocols.steps.ethicsAndRisk.consentAndRisk.inputs.consentType.title" />
            </Text>
          }
          reference="informed_consent"
          reduxState={ethics}
        >
          <Stack>
            <Paper radius="md" bg="gray.0">
              <>
                <ReduxViewComponent
                  reference="has_informed_consent"
                  reduxState={ethics}
                  type="text"
                  label={
                    <Translation tkey="protocols.steps.ethicsAndRisk.consentAndRisk.inputs.consentType.title" />
                  }
                />
              </>
              {ethics?.has_informed_consent?.value === 'Yes Required' && (
                <>
                  <ReduxViewComponent
                    reference="consent_document"
                    reduxState={ethics}
                    type="file"
                    label="Consent Document in English Language"
                  />
                  <ReduxViewComponent
                    reference="consent_document_in_local_language"
                    reduxState={ethics}
                    type="file"
                    label="Consent Document in Local Language"
                  />
                </>
              )}
              {ethics?.type_of_consents?.value?.length > 0 && (
                <ReduxViewComponent
                  reference="type_of_consents__value"
                  reduxState={ethics}
                  type="multi-badge"
                  bg={'gray.1'}
                  label={
                    <Translation tkey="protocolReview.tabs.ethics.typeOfContents.label" />
                  }
                />
              )}
              {ethics?.consent_obtainers?.value?.length > 0 && (
                <ReduxViewComponent
                  reference="consent_obtainers__value"
                  reduxState={ethics}
                  type="multi-badge"
                  bg={'gray.1'}
                  label={t('protocolReview.tabs.ethics.consentObtainer.label')}
                />
              )}
              {ethics?.other_consent_obtainer?.value?.length > 0 && (
                <ReduxViewComponent
                  reference="other_consent_obtainer"
                  reduxState={ethics}
                  type="text"
                  label={t('protocolReview.tabs.ethics.consentObtainer.label')}
                />
              )}
              {ethics?.language_of_consent?.value?.length > 0 && (
                <ReduxViewComponent
                  reference="language_of_consent__value"
                  reduxState={ethics}
                  type="multi-badge"
                  bg={'gray.1'}
                  label={t(
                    'protocolReview.tabs.ethics.languageOfConsent.label',
                  )}
                />
              )}
              {ethics?.other_language?.value?.trim() && (
                <ReduxViewComponent
                  reference="other_language"
                  reduxState={ethics}
                  type="text"
                  label={t(
                    'protocolReview.tabs.ethics.otherConsentLanguage.label',
                  )}
                />
              )}
              {ethics?.consent_description.value && (
                <ReduxViewComponent
                  reference="consent_description"
                  reduxState={ethics}
                  type="text"
                  label={
                    ethics?.has_informed_consent?.value === 'wavier'
                      ? 'other consent obtainer'
                      : 'other consent description'
                  }
                />
              )}
            </Paper>
          </Stack>
        </ReduxViewGroupComponent>
      )}
    </>
  );
}
