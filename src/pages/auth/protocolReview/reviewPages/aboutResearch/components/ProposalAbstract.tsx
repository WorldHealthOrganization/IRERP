import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import Translation from '@components/Translation';
import ReduxViewComponent from '@components/ViewComponents/ReduxViewComponent';
import ReduxViewGroupComponent from '@components/ViewComponents/ReduxViewGroupComponent';
import { Paper, Stack, Text } from '@mantine/core';
import { useSelector } from 'react-redux';

export default function ProposalAbstract() {
  const { about } = useSelector(selectProtocolReview);

  return (
    <ReduxViewGroupComponent
      label={
        <Text fz="body_s" fw={500}>
          <Translation tkey="protocols.steps.aboutYourResearch.proposolAbstract.title" />
        </Text>
      }
      reference="proposal_summary"
      reduxState={about}
    >
      <Stack>
        <Paper bg="gray.0">
          <ReduxViewComponent
            reference="introduction"
            reduxState={about}
            type="text"
            label={
              <Translation tkey="protocols.steps.aboutYourResearch.proposolAbstract.inputs.introduction.label" />
            }
          />
          <ReduxViewComponent
            reference="objectives"
            reduxState={about}
            type="text"
            label={
              <Translation tkey="protocols.steps.aboutYourResearch.proposolAbstract.inputs.studyObjective.label" />
            }
          />

          <ReduxViewComponent
            reference="methods"
            reduxState={about}
            type="text"
            label={
              <Translation tkey="protocols.steps.aboutYourResearch.proposolAbstract.inputs.studyMethod.label" />
            }
          />
          <ReduxViewComponent
            reference="expected_outcomes"
            reduxState={about}
            type="text"
            label={
              <Translation tkey="protocols.steps.aboutYourResearch.proposolAbstract.inputs.expectedOutcome.label" />
            }
          />
        </Paper>
      </Stack>
    </ReduxViewGroupComponent>
  );
}
