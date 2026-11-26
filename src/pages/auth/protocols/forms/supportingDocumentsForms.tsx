import { useInitializeComments } from '@hooks/comments/useInitializeComments';
import { ScrollRestoration } from 'react-router-dom';
import useProtocolId from '../hooks/useProtocolId';
import SupportingDocumentsFields from './components/supportingDocuments';

// const { useProtocolFormContext } = protocolFormContext;

export default function SupportingDocumentsForm() {
  useProtocolId('supporting_documents.protocol');
  useInitializeComments('supporting_documents');

  return (
    <>
      <ScrollRestoration />
      <SupportingDocumentsFields />
    </>
  );
}
