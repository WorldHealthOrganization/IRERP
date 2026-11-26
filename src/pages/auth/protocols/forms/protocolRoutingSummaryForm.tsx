import { ScrollRestoration } from 'react-router-dom';
import useProtocolId from '../hooks/useProtocolId';
import ProtocolRoutingSummaryFields from './components/protocolRoutingSummaryComponents';

export default function ProtocolRoutingSummaryForm() {
  useProtocolId('routing.protocol');
  return (
    <>
      <ScrollRestoration />
      <ProtocolRoutingSummaryFields />
    </>
  );
}
