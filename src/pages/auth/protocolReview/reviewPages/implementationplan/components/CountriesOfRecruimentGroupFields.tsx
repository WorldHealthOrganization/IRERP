import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import Translation from '@components/Translation';
import ReduxViewGroupComponent from '@components/ViewComponents/ReduxViewGroupComponent';
import { Divider, Stack, Text } from '@mantine/core';
import { useSelector } from 'react-redux';
import CountriesOfRecruiment from './CountriesOfRecruiment';
import ResearchSites from './ResearchSites';

export default function CountriesOfRecruimentGroupFields() {
  const { implementation_plan } = useSelector(selectProtocolReview);

  return (
    <Stack>
      <ReduxViewGroupComponent
        label={
          <Text fz="body_s" fw={500}>
            <Translation tkey="protocolReview.tabs.implementationPlan.countryRecruitment.title" />
          </Text>
        }
        reference="countries_of_recruitment_section"
        reduxState={implementation_plan}
      >
        <CountriesOfRecruiment />
        <Divider my="sm" />
        <ResearchSites />
      </ReduxViewGroupComponent>
    </Stack>
  );
}
