import { useInitializeComments } from '@hooks/comments/useInitializeComments';
import { ScrollRestoration } from 'react-router-dom';
import useProtocolId from '../hooks/useProtocolId';
import MethodologyFields from './components/methodologyComponents';

export default function MethodologyForm() {
  useProtocolId('methodology.protocol');
  useInitializeComments('methodology');
  return (
    <>
      <ScrollRestoration />
      <MethodologyFields />
    </>
  );
}
