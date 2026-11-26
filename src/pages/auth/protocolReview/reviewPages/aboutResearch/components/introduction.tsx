import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import Translation from '@components/Translation';
import ReduxViewComponent from '@components/ViewComponents/ReduxViewComponent';
import { Paper, Stack, Text } from '@mantine/core';
import { useSelector } from 'react-redux';

export default function Introduction() {
  const { about } = useSelector(selectProtocolReview);

  return (
    <Stack>
      <Paper bg="gray.0" p="md">
        <Text fz="body_s" fw={500}>
          <Translation tkey="protocols.steps.aboutYourResearch.introduction.title" />
        </Text>
        <ReduxViewComponent
          reference="introduction_background"
          reduxState={about}
          type="rich-text"
          label={
            <Translation tkey="protocols.steps.aboutYourResearch.introduction.inputs.backgroundAndRationale.label" />
          }
        />

        <ReduxViewComponent
          reference="introduction_objective"
          reduxState={about}
          type="rich-text"
          label={
            <Translation tkey="protocols.steps.aboutYourResearch.introduction.inputs.objectives.label" />
          }
        />
      </Paper>
    </Stack>
  );
}
