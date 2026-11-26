import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import Translation from '@components/Translation';
import ReduxViewComponent from '@components/ViewComponents/ReduxViewComponent';
import ReduxViewGroupComponent from '@components/ViewComponents/ReduxViewGroupComponent';
import useTranslation from '@hooks/useTranslation';
import { Paper, Stack, Text } from '@mantine/core';
import { useSelector } from 'react-redux';

export default function StudyProcedure() {
  const { t } = useTranslation();
  const { ethics } = useSelector(selectProtocolReview);

  return (
    <>
      <ReduxViewGroupComponent
        label={
          <Text fz="body_s" fw={500}>
            <Translation tkey="protocols.steps.ethicsAndRisk.studyProcedures.title" />
          </Text>
        }
        reference="study_procedures"
        reduxState={ethics}
      >
        <Stack>
          <Paper bg="gray.0">
            <ReduxViewComponent
              reference="use_of_new_medical_treatment"
              reduxState={ethics}
              type="boolean"
              label={t('protocolReview.tabs.ethics.medicalTreatments.label')}
            />
            <ReduxViewComponent
              reference="collection_bio_samples"
              reduxState={ethics}
              type="boolean"
              label={t('protocolReview.tabs.ethics.biologicalSamples.label')}
            />
            {ethics?.collection_bio_samples?.value && (
              <ReduxViewComponent
                reference="is_shipped_outside"
                reduxState={ethics}
                type="boolean"
                label={t('protocolReview.tabs.ethics.shippedOutside.label')}
              />
            )}
            {ethics?.is_shipped_outside?.value && (
              <ReduxViewComponent
                reference="shipping_reason"
                reduxState={ethics}
                type="text"
                label={t('protocolReview.tabs.ethics.reason.label')}
              />
            )}

            <ReduxViewComponent
              reference="use_of_ionizing_radiation"
              reduxState={ethics}
              type="boolean"
              label={t('protocolReview.tabs.ethics.useOfIonization.label')}
            />
            <ReduxViewComponent
              reference="involvement_of_pain"
              reduxState={ethics}
              type="boolean"
              label={t('protocolReview.tabs.ethics.involvementOfPain.label')}
            />
            <ReduxViewComponent
              reference="collection_of_sensitive_data"
              reduxState={ethics}
              type="boolean"
              label={t('protocolReview.tabs.ethics.sensitiveData.label')}
            />
            <ReduxViewComponent
              reference="use_of_assisted_reproductive_tech"
              reduxState={ethics}
              type="boolean"
              label={t('protocolReview.tabs.ethics.reproductiveTech.label')}
            />
            <ReduxViewComponent
              reference="genetic_genomic_research"
              reduxState={ethics}
              type="boolean"
              label={t('protocolReview.tabs.ethics.geneticresearch.label')}
            />
            <ReduxViewComponent
              reference="stem_cell_research"
              reduxState={ethics}
              type="boolean"
              label={t('protocolReview.tabs.ethics.stemCell.label')}
            />
            <ReduxViewComponent
              reference="biosafety_risk"
              reduxState={ethics}
              type="boolean"
              label={t('protocolReview.tabs.ethics.biologicalRisk.label')}
            />
          </Paper>
        </Stack>
      </ReduxViewGroupComponent>
    </>
  );
}
