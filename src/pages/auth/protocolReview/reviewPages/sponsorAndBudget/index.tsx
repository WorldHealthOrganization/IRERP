import { useInitializeComments } from '@hooks/comments/useInitializeComments';
import { ScrollRestoration } from 'react-router-dom';
import HistoryProvider from '../../contexts/fieldHistory';
import SponsorAndBudgetComponent from './components/SponsorAndBudgetComponent';

export default function ProtocolReviewSponsorAndBudget() {
  useInitializeComments('sponsorship_budget');
  return (
    <>
      <ScrollRestoration />
      <HistoryProvider>
        <SponsorAndBudgetComponent />
      </HistoryProvider>
    </>
  );
}
