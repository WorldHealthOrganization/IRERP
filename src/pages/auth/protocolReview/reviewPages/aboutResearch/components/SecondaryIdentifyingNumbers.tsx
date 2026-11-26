import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import Translation from '@components/Translation';
import ReduxViewComponent from '@components/ViewComponents/ReduxViewComponent';
import ReduxViewGroupComponent from '@components/ViewComponents/ReduxViewGroupComponent';
import { Grid, Stack, Text } from '@mantine/core';
import React from 'react';
import { useSelector } from 'react-redux';

export default function SecondaryIdentifyingNumbers() {
  const { about } = useSelector(selectProtocolReview);

  return (
    <ReduxViewGroupComponent
      label={
        <Text fz="body_s" fw={500}>
          <Translation tkey="protocolReview.tabs.aboutResearch.secondaryIdentifying.title" />
        </Text>
      }
      reference="secondary_ids"
      reduxState={about}
    >
      <Stack mb="sm">
        <Grid bg="gray.0" p="md" className="rounded-md">
          {Array.isArray(about?.secondary_ids?.value) &&
          about?.secondary_ids?.value?.length > 0 ? (
            about?.secondary_ids?.value?.map((secondary, i) => (
              <React.Fragment key={i}>
                <Grid.Col span={6}>
                  <ReduxViewComponent
                    reference="issuing_authority"
                    reduxState={secondary}
                    type="text"
                    label={
                      <Translation tkey="protocols.steps.aboutYourResearch.secondaryIdentify.inputs.issuingAuthority.label" />
                    }
                  />
                </Grid.Col>
                <Grid.Col span={6}>
                  <ReduxViewComponent
                    reference="identifier_number"
                    reduxState={secondary}
                    type="text"
                    label={
                      <Translation tkey="protocols.steps.aboutYourResearch.secondaryIdentify.inputs.identifyNumber.label" />
                    }
                  />
                </Grid.Col>
              </React.Fragment>
            ))
          ) : (
            <Text fz="caption_l" c="dimmed" fw={400}>
              Not Applicable
            </Text>
          )}
        </Grid>
      </Stack>
    </ReduxViewGroupComponent>
  );
}
