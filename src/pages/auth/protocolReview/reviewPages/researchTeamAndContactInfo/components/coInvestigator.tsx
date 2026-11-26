import { RESEARCH_TEAM_MEMBER_ROLE } from '@/constants/protocols';
import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import Translation from '@components/Translation';
import ReduxViewGroupComponent from '@components/ViewComponents/ReduxViewGroupComponent';
import { Divider, rem, Stack, Text } from '@mantine/core';
import { useSelector } from 'react-redux';
import MemberDetails from './memberDetails';

export default function CoInvestigator() {
  const { research_team } = useSelector(selectProtocolReview);

  return (
    <>
      {(research_team.co_investigator.value?.length ?? 0) > 0 && (
        <ReduxViewGroupComponent
          label={
            <Text fz="body_s" fw={500}>
              <Translation tkey="protocolReview.tabs.researchTeam.coInvestigator" />
            </Text>
          }
          reference={RESEARCH_TEAM_MEMBER_ROLE.CO_INVESTIGATOR}
          reduxState={research_team}
        >
          <>
            <Stack gap={rem(4)}>
              {research_team.co_investigator.value?.map(
                (CoInvestigator, index) => (
                  // @ts-expect-error fix later
                  <MemberDetails member={CoInvestigator} key={index} />
                ),
              )}
            </Stack>
            <Divider my="md" />
          </>
        </ReduxViewGroupComponent>
      )}
    </>
  );
}
