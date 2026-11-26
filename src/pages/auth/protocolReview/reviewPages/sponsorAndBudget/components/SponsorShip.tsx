import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import Translation from '@components/Translation';
import ReduxViewGroupComponent from '@components/ViewComponents/ReduxViewGroupComponent';
import { Paper, rem, Stack, Text } from '@mantine/core';
import { useSelector } from 'react-redux';
import SponsorDetails from './sponsorDetails';

export default function SponsorShip() {
  const { sponsorship_budget } = useSelector(selectProtocolReview);
  const primarySponsor =
    sponsorship_budget?.sponsors?.value?.find(
      (sponsor) => sponsor.type.value === 'primary',
    ) ?? null;

  if (!primarySponsor) return;

  return (
    <ReduxViewGroupComponent
      label={
        <Text fz="caption_l" fw={500}>
          <Translation tkey="protocolReview.tabs.sponsorShip.sponsorShip.title" />
        </Text>
      }
      reference="primary_sponsor"
      reduxState={sponsorship_budget}
    >
      <Stack gap={rem(16)}>
        <Paper bg="gray.0" radius="md" p="xs">
          <Text fz="caption_l" fw={500} mb={rem(8)}>
            <Translation tkey="protocolReview.tabs.sponsorShip.sponsorShip.primarySponsor.title" />
          </Text>
          {/* @ts-expect-error fix later */}
          <SponsorDetails sponsor={primarySponsor} />
        </Paper>
      </Stack>
    </ReduxViewGroupComponent>
  );
}
