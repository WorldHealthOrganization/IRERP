import { useInitializeComments } from '@hooks/comments/useInitializeComments';
import { ScrollRestoration } from 'react-router-dom';
import HistoryProvider from '../../contexts/fieldHistory';
import ImplementationPlanView from './components/implementationPlanView';

export default function ProtocolReviewImplementationPlan() {
  useInitializeComments('implementation_plan');
  return (
    <>
      <ScrollRestoration />
      <HistoryProvider>
        <ImplementationPlanView />
      </HistoryProvider>
    </>
  );
}
