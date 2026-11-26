import ProtocolActions from './protocolActions';
import ProtocolStatus from './protocolStatus';

export default function ProtocolSummaryContent() {
  const protocolActions = false;
  return <>{protocolActions ? <ProtocolActions /> : <ProtocolStatus />}</>;
}
