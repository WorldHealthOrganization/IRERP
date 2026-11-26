import {
  ISupportingDocuments,
  TSupportingDocumentForm,
} from '@/interface/protocol.interface';
import { deepCopy } from '@utils/objectUtils';
import { UploadResponse } from '@utils/uploadFile';
import { produce } from 'immer';
import { protocolInitialValues } from '../forms/constants';

export function getSupportingDocumentsValues(
  data: ISupportingDocuments | null | undefined,
  supportingDocuments: ISupportingDocuments,
): TSupportingDocumentForm {
  if (!data) return protocolInitialValues.supporting_documents;
  return produce(
    deepCopy({
      ...protocolInitialValues.supporting_documents,
      documents: supportingDocuments,
    }) as unknown as TSupportingDocumentForm,
    (draft) => {
      if (data?.additional_documents) {
        draft.additional_documents = data.additional_documents;
      }
      if (data?.documents) {
        draft?.documents?.forEach((doc, index) => {
          const existingDoc = data?.documents?.find((d) => d.type === doc.type);
          if (existingDoc) {
            draft.documents[index].not_applicable = existingDoc.not_applicable;
            draft.documents[index].files = existingDoc.files;
            draft.documents[index].description = existingDoc.description;
          }
        });
      }
      if (data?.other_protocols) {
        data.other_protocols?.forEach((file) => {
          draft.other_protocols?.push(file);
        });
      }
    },
  );
}

export const transformSupportingDocumentsValues = (
  data: TSupportingDocumentForm,
) => {
  const supportingDocumentsData = deepCopy(data);
  return produce(supportingDocumentsData, (draft) => {
    draft.documents = draft.documents?.map((doc) => {
      doc.files = doc.files?.map((file) => (file as UploadResponse)?.id);
      return doc;
    });
    draft.additional_documents = draft.additional_documents?.map((doc) => {
      doc.files = doc.files?.map((file) => (file as UploadResponse)?.id);
      return doc;
    });
  });
};
