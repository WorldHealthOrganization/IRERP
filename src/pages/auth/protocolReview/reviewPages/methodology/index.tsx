import { ScrollRestoration } from 'react-router-dom';
import HistoryProvider from '../../contexts/fieldHistory';
import MethodologyView from './components/methodologyView';
export default function ProtocolReviewMethodology() {
  return (
    <>
      <ScrollRestoration />
      <HistoryProvider>
        <MethodologyView />
      </HistoryProvider>
    </>
  );
}
