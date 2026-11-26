// import useProtocolId from '../hooks/useProtocolId';
import { useInitializeComments } from '@hooks/comments/useInitializeComments';
import { ScrollRestoration } from 'react-router-dom';
import useProtocolId from '../hooks/useProtocolId';
import SponserAndBudgetFields from './components/sponserAndBudgetComponents';

export default function SponsorAndBudgetForm() {
  useProtocolId('sponsorship_budget.protocol');
  useInitializeComments('sponsorship_budget');
  return (
    <>
      <ScrollRestoration />
      <SponserAndBudgetFields />
    </>
  );
}
