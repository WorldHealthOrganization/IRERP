import { ProtocolReviewParams } from '@/interface/protocol.interface';
import useProtocolReview from '@/queries/protocolQuery';
import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import Translation from '@components/Translation';
import ReduxViewComponent from '@components/ViewComponents/ReduxViewComponent';
import { Stack, Text } from '@mantine/core';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';

export default function TotalBudgetBreakdown() {
  const { sponsorship_budget } = useSelector(selectProtocolReview);
  const { id } = useParams<ProtocolReviewParams>();
  const [protocolData] = useProtocolReview({
    protocolId: id as ID,
  });

  return (
    <Stack gap={0}>
      <Text fz="body_s" fw={500}>
        <Translation tkey="protocolReview.tabs.sponsorShip.budgetBreakDown.title" />
      </Text>
      {protocolData?.sponsorship_budget?.budget_breakdown ? (
        <ReduxViewComponent
          type="rich-text"
          reduxState={sponsorship_budget}
          reference="budget_breakdown"
          label=""
        />
      ) : (
        '-'
      )}
    </Stack>
  );
}
