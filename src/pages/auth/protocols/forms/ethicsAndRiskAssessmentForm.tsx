import { useInitializeComments } from '@hooks/comments/useInitializeComments';
import { ScrollRestoration } from 'react-router-dom';
import useProtocolId from '../hooks/useProtocolId';
import EthicsAndRiskAssessmentFields from './components/ethicsAndRiskAssesmentComponent';
export default function EthicsRiskAssessmentForm() {
  useProtocolId('ethics.protocol');
  useInitializeComments('ethics');
  return (
    <>
      <ScrollRestoration />
      <EthicsAndRiskAssessmentFields />
    </>
  );
}
