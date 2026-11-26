import { useInitializeComments } from '@hooks/comments/useInitializeComments';
import { ScrollRestoration } from 'react-router-dom';
import HistoryProvider from '../../contexts/fieldHistory';
import EthicsView from './components/ethicsView';

export default function ProtocolReviewEthicsAndRiskAssessment() {
  useInitializeComments('ethics');
  return (
    <>
      <ScrollRestoration />
      <HistoryProvider>
        <EthicsView />
      </HistoryProvider>
    </>
  );
}
