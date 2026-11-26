import { useInitializeComments } from '@hooks/comments/useInitializeComments';
import { ScrollRestoration } from 'react-router-dom';
import useProtocolId from '../hooks/useProtocolId';
import ResearchTeamFields from './components/researchTeamsComponents';

export default function ResearchTeamForm() {
  useProtocolId('research_team.protocol');
  useInitializeComments('research_team');
  return (
    <>
      <ScrollRestoration />
      <ResearchTeamFields />
    </>
  );
}
