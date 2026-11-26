import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import Translation from '@components/Translation';
import ReduxViewComponent from '@components/ViewComponents/ReduxViewComponent';
import ReduxViewGroupComponent from '@components/ViewComponents/ReduxViewGroupComponent';
import { Grid, Paper } from '@mantine/core';
import { useSelector } from 'react-redux';

export default function StudentResearch() {
  const { research_team } = useSelector(selectProtocolReview);
  return (
    <ReduxViewGroupComponent
      label={''}
      reference="student_research"
      reduxState={research_team}
    >
      <Paper radius="md" bg="gray.0">
        <ReduxViewComponent
          reference="is_student_research"
          reduxState={research_team}
          type="boolean"
          label={
            <Translation tkey="protocolReview.tabs.researchTeam.studentResearch.viewLabel" />
          }
        />
        {research_team?.is_student_research?.value === 'true' && (
          <Grid>
            <Grid.Col span={6}>
              <ReduxViewComponent
                reference="student_institution"
                reduxState={research_team}
                type="text"
                label={
                  <Translation tkey="protocols.steps.researchTeams.studentResearchInfo.inputs.institution.label" />
                }
              />
            </Grid.Col>

            <Grid.Col span={6}>
              <ReduxViewComponent
                reference="academic_degree"
                reduxState={research_team}
                type="text"
                label={
                  <Translation tkey="protocols.steps.researchTeams.studentResearchInfo.inputs.academicDegree.label" />
                }
              />
            </Grid.Col>
          </Grid>
        )}
      </Paper>
    </ReduxViewGroupComponent>
  );
}
