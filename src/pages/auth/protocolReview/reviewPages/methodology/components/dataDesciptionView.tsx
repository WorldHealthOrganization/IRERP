import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import Translation from '@components/Translation';
import ReduxViewComponent from '@components/ViewComponents/ReduxViewComponent';
import ReduxViewGroupComponent from '@components/ViewComponents/ReduxViewGroupComponent';
import { Stack, Text } from '@mantine/core';
import { useSelector } from 'react-redux';

export default function DataDesciptionView() {
  const { methodology } = useSelector(selectProtocolReview);
  return (
    <Stack gap={0}>
      <Stack gap={0}>
        <ReduxViewGroupComponent
          label={''}
          reference="data_description_document"
          reduxState={methodology}
        >
          <ReduxViewComponent
            reference="data_collection"
            reduxState={methodology}
            type="rich-text"
            label={
              <Text fz="body_s" fw={500}>
                <Translation tkey="protocols.steps.methodology.dataDescription.dataCollection.label" />
              </Text>
            }
          />
          <ReduxViewComponent
            type="file"
            reduxState={methodology}
            reference="add_questionnaire"
            label={
              <Text fz="body_s" fw={500}>
                <Translation tkey="protocols.steps.methodology.dataDescription.addQuestionnaire.label" />
              </Text>
            }
          />
        </ReduxViewGroupComponent>
        <ReduxViewComponent
          reference="data_analysis"
          reduxState={methodology}
          type="rich-text"
          label={
            <Text fz="body_s" fw={500}>
              <Translation tkey="protocols.steps.methodology.dataDescription.dataAnalysis.label" />
            </Text>
          }
        />
        <ReduxViewComponent
          reference="data_management"
          reduxState={methodology}
          type="rich-text"
          label={
            <Text fz="body_s" fw={500}>
              <Translation tkey="protocols.steps.methodology.dataDescription.dataManagement.label" />
            </Text>
          }
        />
      </Stack>
    </Stack>
  );
}
