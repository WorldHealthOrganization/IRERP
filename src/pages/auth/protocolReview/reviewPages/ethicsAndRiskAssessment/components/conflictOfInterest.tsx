import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import Translation from '@components/Translation';
import ReduxViewComponent from '@components/ViewComponents/ReduxViewComponent';
import { Divider, Paper, Stack, Text } from '@mantine/core';
import { useSelector } from 'react-redux';

export default function ConflictOfInterest() {
  const { ethics } = useSelector(selectProtocolReview);
  return (
    <Stack>
      <Divider my="sm" />
      <Paper radius="md" bg="white">
        <ReduxViewComponent
          reference="confidentiality_of_data"
          reduxState={ethics}
          type="rich-text"
          label={
            <Text fz="body_s" fw={500}>
              <Translation tkey="protocolReview.tabs.ethics.confidentialData.label" />
            </Text>
          }
        />
        <ReduxViewComponent
          reference="communication_of_changes"
          reduxState={ethics}
          type="rich-text"
          label={
            <Text fz="body_s" fw={500}>
              <Translation tkey="protocolReview.tabs.ethics.communicationChange.label" />{' '}
            </Text>
          }
        />
      </Paper>
    </Stack>
  );
}
