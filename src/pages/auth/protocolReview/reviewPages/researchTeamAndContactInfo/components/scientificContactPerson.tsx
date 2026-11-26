import { RESEARCH_TEAM_MEMBER_ROLE } from '@/constants/protocols';
import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import Translation from '@components/Translation';
import ReduxViewGroupComponent from '@components/ViewComponents/ReduxViewGroupComponent';
import { Divider, rem, Stack, Text } from '@mantine/core';
import { useSelector } from 'react-redux';
import MemberDetails from './memberDetails';

export default function ScientificContactPerson() {
  const { research_team } = useSelector(selectProtocolReview);

  return (
    <>
      {research_team?.scientific_contact_person?.value && (
        <ReduxViewGroupComponent
          label={
            <Text fz="body_s" fw={500}>
              <Translation tkey="protocolReview.tabs.researchTeam.scientificContactPerson" />
            </Text>
          }
          reference={RESEARCH_TEAM_MEMBER_ROLE.SCIENTIFIC_CONTACT_PERSON}
          reduxState={research_team}
        >
          <Stack gap={rem(4)}>
            <MemberDetails
              // @ts-expect-error fix later
              member={research_team?.scientific_contact_person?.value}
            />
          </Stack>
          <Divider my="md" />
        </ReduxViewGroupComponent>
      )}
    </>
  );
}
