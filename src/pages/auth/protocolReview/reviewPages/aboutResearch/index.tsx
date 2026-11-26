import { useInitializeComments } from '@hooks/comments/useInitializeComments';
import { ScrollRestoration } from 'react-router-dom';
import HistoryProvider from '../../contexts/fieldHistory';
import AboutYourResearch from './AboutYourResearch';

export default function ProtocolReviewAboutResearch() {
  useInitializeComments('about');
  return (
    <>
      <ScrollRestoration />
      <HistoryProvider>
        <AboutYourResearch />
      </HistoryProvider>
    </>
  );
}
