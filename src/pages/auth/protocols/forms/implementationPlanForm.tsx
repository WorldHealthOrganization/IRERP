import { useInitializeComments } from '@hooks/comments/useInitializeComments';
import { ScrollRestoration } from 'react-router-dom';
import useProtocolId from '../hooks/useProtocolId';
import ImplementationPlanFields from './components/implementationPlanComponents';

export default function ImplementationPlanForm() {
  useProtocolId('implementation_plan.protocol');
  useInitializeComments('implementation_plan');
  return (
    <>
      <ScrollRestoration />
      <ImplementationPlanFields />
    </>
  );
}
