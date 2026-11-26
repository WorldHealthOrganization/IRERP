import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import Translation from '@components/Translation';
import ReduxViewGroupComponent from '@components/ViewComponents/ReduxViewGroupComponent';
import { Paper, Stack, Text } from '@mantine/core';
import { useSelector } from 'react-redux';
import SponsorDetails from './sponsorDetails';

export default function SecondarySponsor() {
  const { sponsorship_budget } = useSelector(selectProtocolReview);
  const secondarySponsors = (sponsorship_budget?.sponsors?.value ?? []).filter(
    (sponsor) => sponsor?.type?.value === 'secondary',
  );

  return (
    <>
      {secondarySponsors.length > 0 && (
        <ReduxViewGroupComponent
          label={
            <Text fz="caption_l" fw={500}>
              <Translation tkey="protocolReview.tabs.sponsorShip.sponsorShip.secondarySponsor.title" />
            </Text>
          }
          reference="secondary_sponsor"
          reduxState={sponsorship_budget}
        >
          <Stack>
            {secondarySponsors?.map((sponsor, i) => (
              <Paper bg="gray.0" radius="xl" p="xs" key={i}>
                {/* @ts-expect-error fix later */}
                <SponsorDetails sponsor={sponsor} />
              </Paper>
            ))}
          </Stack>
        </ReduxViewGroupComponent>
      )}
    </>
  );
}
