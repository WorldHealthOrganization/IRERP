import { RESEARCH_TEAM_MEMBER_ROLE } from '@/constants/protocols';
import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import Translation from '@components/Translation';
import ReduxViewGroupComponent from '@components/ViewComponents/ReduxViewGroupComponent';
import { Divider, rem, Stack, Text } from '@mantine/core';
import { useSelector } from 'react-redux';
import MemberDetails from './memberDetails';

export default function Copi() {
  const { research_team } = useSelector(selectProtocolReview);

  return (
    <>
      {research_team?.co_principal_investigator?.value.length > 0 && (
        <ReduxViewGroupComponent
          label={
            <Text fz="body_s" fw={500}>
              <Translation tkey="protocolReview.tabs.researchTeam.copi" />
            </Text>
          }
          reference={RESEARCH_TEAM_MEMBER_ROLE.CO_PRINCIPAL_INVESTIGATOR}
          reduxState={research_team}
        >
          <>
            <Stack gap={rem(4)}>
              {research_team?.co_principal_investigator?.value.map(
                (copi, _index) => (
                  // @ts-expect-error fix later
                  <MemberDetails member={copi} key={_index} />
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
