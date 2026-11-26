import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import Translation from '@components/Translation';
import ReduxViewComponent from '@components/ViewComponents/ReduxViewComponent';
import { Flex, Text } from '@mantine/core';
import { useSelector } from 'react-redux';

export default function TotalBudget() {
  const { sponsorship_budget } = useSelector(selectProtocolReview);

  return (
    <Flex justify="space-between">
      <Text fw={500}>
        <Translation tkey="protocolReview.tabs.sponsorShip.sponsorShip.totalBudget.title" />
      </Text>
      <ReduxViewComponent
        reduxState={sponsorship_budget}
        reference="total_budget"
        type="currency-amount"
        label=""
      />
    </Flex>
  );
}
