import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import { Card, Divider, rem, Stack } from '@mantine/core';
import ProtocolReviewPageTitle from '@pages/auth/protocolReview/components/ProtocolReviewPageTitle';
import { useSelector } from 'react-redux';
import SecondarySponsor from './SecondarySponsor';
import SelfSponsor from './selfSponsor';
import SponsorShip from './SponsorShip';
import TotalBudget from './totalBudget';
import TotalBudgetBreakdown from './TotalBudgetBreakdown';

export default function SponsorAndBudgetComponent() {
  const { sponsorship_budget } = useSelector(selectProtocolReview);
  const isSelfSponsored = sponsorship_budget?.is_self_sponsored?.value;

  return (
    <Card radius="xxl" bg="white" p={rem(24)}>
      <ProtocolReviewPageTitle titleTranslationKey="protocolReview.tabs.sponsorShip.title" />

      <Stack gap={rem(16)}>
        <SelfSponsor />

        {!isSelfSponsored && (
          <>
            <SponsorShip />
            <Divider my="sm" />
            <SecondarySponsor />
          </>
        )}
        <TotalBudgetBreakdown />
        <TotalBudget />
      </Stack>
    </Card>
  );
}
