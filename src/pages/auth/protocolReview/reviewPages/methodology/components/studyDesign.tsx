import { STUDY_DESIGN_TYPES } from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import useProtocolReview from '@/queries/protocolQuery';
import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import Translation from '@components/Translation';
import ReduxViewComponent from '@components/ViewComponents/ReduxViewComponent';
import ReduxViewGroupComponent from '@components/ViewComponents/ReduxViewGroupComponent';
import { useInitializeComments } from '@hooks/comments/useInitializeComments';
import { Divider, Paper, Text } from '@mantine/core';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import InclusionExclusion from './InclusionExclusion';
import Interventions from './Interversions';
import RandomizationDetails from './RandomizationDetails';
import SampleSize from './SampleSize';

export default function StudyDesign() {
  const { id } = useParams<ProtocolReviewParams>();

  const [protocolData] = useProtocolReview({
    protocolId: id as ID,
  });
  const methodologyData = protocolData?.methodology;

  const { methodology } = useSelector(selectProtocolReview);
  const randomize = methodology?.study_type?.value === 'interventional';
  const visibleRandom = [
    'randomized_parallel_group_trial',
    'randomized_parallel_group_placebo_controlled_trial',
    'randomized_parallel_group_active_controlled_trial',
    'randomized_parallel_group_multiple_arm_trial',
    'randomized_crossover_trial',
    'randomized_factorial_trial',
  ].includes(methodology?.study_design?.value ?? '');
  useInitializeComments('methodology');
  return (
    <>
      <ReduxViewComponent
        reference="study_type"
        reduxState={methodology}
        type="text"
        label={
          <Text fz="body_s" fw={500}>
            <Translation tkey="protocolReview.tabs.methodology.studyType.label" />
          </Text>
        }
      />
      <ReduxViewGroupComponent
        label={
          <Text fz="body_s" fw={500}>
            <Translation tkey="protocolReview.tabs.methodology.studyDesign.title" />
          </Text>
        }
        reference="study_design_group"
        reduxState={methodology}
      >
        <Paper radius="md" bg="gray.0">
          <>
            <ReduxViewComponent
              reference="study_design"
              reduxState={methodology}
              type="text"
              label={
                <Translation tkey="protocolReview.tabs.methodology.designLabel.label" />
              }
            />
            <ReduxViewComponent
              reference="study_design_description"
              reduxState={methodology}
              type="rich-text"
              label={
                <Translation tkey="protocolReview.tabs.methodology.designLabel.descLable" />
              }
            />
          </>

          {methodologyData?.study_type?.toLowerCase() ===
            STUDY_DESIGN_TYPES.INTERVENTIONAL && (
            <>
              <ReduxViewComponent
                reference="is_clinical_trial"
                reduxState={methodology}
                type="boolean"
                label={
                  <Translation tkey="protocolReview.tabs.methodology.clinicalTrial.label" />
                }
              />
              {methodologyData?.is_clinical_trial && (
                <ReduxViewComponent
                  reference="dda_approved_file"
                  reduxState={methodology}
                  type="file"
                  label={
                    <Translation tkey="protocolReview.tabs.methodology.document.label" />
                  }
                />
              )}
              <ReduxViewComponent
                reference="masking"
                reduxState={methodology}
                type="text"
                label={
                  <Translation tkey="protocolReview.tabs.methodology.maskingBlinding.label" />
                }
              />

              <ReduxViewComponent
                reference="trial_phase"
                reduxState={methodology}
                type="text"
                label={
                  <Translation tkey="protocolReview.tabs.methodology.trialPhase.label" />
                }
              />
            </>
          )}

          <ReduxViewComponent
            reference="purpose_of_study_value"
            reduxState={methodology}
            type="text"
            label={
              <Translation tkey="protocolReview.tabs.methodology.purposeOfStudy.label" />
            }
          />
        </Paper>
      </ReduxViewGroupComponent>
      <Divider my="sm" />
      {visibleRandom && randomize && <RandomizationDetails />}
      <InclusionExclusion />
      <Divider my="sm" />
      <SampleSize />
      <Divider my="sm" />
      {methodologyData?.study_type?.toLowerCase() ===
        STUDY_DESIGN_TYPES.INTERVENTIONAL && (
        <Interventions methodologyData={methodologyData} />
      )}
    </>
  );
}
