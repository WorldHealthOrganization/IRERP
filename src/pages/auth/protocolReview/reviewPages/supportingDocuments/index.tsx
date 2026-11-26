import { useInitializeComments } from '@hooks/comments/useInitializeComments';
import { ScrollRestoration } from 'react-router-dom';
import HistoryProvider from '../../contexts/fieldHistory';
import SupportingDocumentsComponent from './components/SupportingDocumentsComponent';

export default function ProtocolReviewSupportingDocuments() {
  useInitializeComments('supporting_documents');

  return (
    <>
      <ScrollRestoration />
      <HistoryProvider>
        <SupportingDocumentsComponent />
      </HistoryProvider>
    </>
  );
}
