import { useInitializeComments } from '@hooks/comments/useInitializeComments';
import { ScrollRestoration } from 'react-router-dom';
import HistoryProvider from '../../contexts/fieldHistory';
import ResearchTeamComponents from './components/ResearchTeamComponents';

export default function ProtocolReviewResearchTeamAndContactInfo() {
  useInitializeComments('research_team');

  return (
    <>
      <ScrollRestoration />
      <HistoryProvider>
        <ResearchTeamComponents />
      </HistoryProvider>
    </>
  );
}
