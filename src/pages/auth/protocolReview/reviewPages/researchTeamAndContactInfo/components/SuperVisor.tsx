import { RESEARCH_TEAM_MEMBER_ROLE } from '@/constants/protocols';
import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import Translation from '@components/Translation';
import ReduxViewGroupComponent from '@components/ViewComponents/ReduxViewGroupComponent';
import { Divider, Stack, Text } from '@mantine/core';
import { useSelector } from 'react-redux';
import MemberDetails from './memberDetails';

export default function SuperVisor() {
  const { research_team } = useSelector(selectProtocolReview);
  return (
    <>
      {research_team?.supervisor?.value?.length > 0 && (
        <>
          <ReduxViewGroupComponent
            label={
              <Text fz="body_s" fw={500}>
                <Translation tkey="protocolReview.tabs.researchTeam.superVisor" />
              </Text>
            }
            reference={RESEARCH_TEAM_MEMBER_ROLE.SUPERVISORS}
            reduxState={research_team}
          >
            <Stack gap={0}>
              {research_team?.supervisor?.value?.map((supervisor, index) => (
                <MemberDetails
                  // @ts-expect-error fix later
                  member={supervisor}
                  // @ts-expect-error fix later
                  key={supervisor?.id || index}
                />
              ))}
            </Stack>
          </ReduxViewGroupComponent>
          <Divider my="md" />
        </>
      )}
    </>
  );
}
