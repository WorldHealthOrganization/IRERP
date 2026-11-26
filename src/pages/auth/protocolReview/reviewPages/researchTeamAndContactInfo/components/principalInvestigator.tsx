import { RESEARCH_TEAM_MEMBER_ROLE } from '@/constants/protocols';
import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import Translation from '@components/Translation';
import ReduxViewGroupComponent from '@components/ViewComponents/ReduxViewGroupComponent';
import { Divider, rem, Stack, Text } from '@mantine/core';
import { useSelector } from 'react-redux';
import MemberDetails from './memberDetails';

export default function PrincipalInvestigator() {
  const { research_team } = useSelector(selectProtocolReview);

  return (
    <>
      {research_team?.principal_investigator?.value?.length > 0 && (
        <ReduxViewGroupComponent
          label={
            <Text fz="body_s" fw={500}>
              <Translation tkey="protocolReview.tabs.researchTeam.principalInvestigator" />
            </Text>
          }
          reference={RESEARCH_TEAM_MEMBER_ROLE.PRINCIPAL_INVESTIGATOR}
          reduxState={research_team}
        >
          <>
            <Stack gap={rem(4)}>
              {research_team?.principal_investigator?.value?.map(
                (principal, index) => (
                  // @ts-expect-error fix later
                  <MemberDetails member={principal} key={index} />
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
