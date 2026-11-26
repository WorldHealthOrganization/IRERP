import { IListReponse } from '@/interface/api.interface';
import {
  ISupportingDocumentConfig,
  ISupportingDocuments,
} from '@/interface/protocol.interface';
import cax from '@libs/cax';
import {
  queryOptions,
  useQuery,
  UseQueryOptions,
  UseQueryResult,
} from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';

export function documentConfigQueryOption(
  options?: Partial<UseQueryOptions<IListReponse<ISupportingDocumentConfig>>>,
) {
  return queryOptions({
    queryKey: [`/protocols/document-configs/`, null],
    queryFn: () =>
      cax()
        .get(`/protocols/document-configs/?is_active=true`)
        .then(
          (res: AxiosResponse<IListReponse<ISupportingDocumentConfig>>) =>
            res?.data,
        )
        .catch((err: AxiosError<IListReponse<ISupportingDocumentConfig>>) => {
          throw err.response?.data as IListReponse<ISupportingDocumentConfig>;
        }),
    retry: false,
    ...options,
  });
}

export default function useSupportingDocumentFields(
  documentConfigOptions?: Partial<
    UseQueryOptions<IListReponse<ISupportingDocumentConfig>>
  >,
): [
  supportingDocumentFields: ISupportingDocuments['documents'],
  documentConfigs: UseQueryResult<IListReponse<ISupportingDocumentConfig>>,
] {
  const documentConfigs = useQuery(
    documentConfigQueryOption(documentConfigOptions),
  );

  const supportingDocumentFields = documentConfigs?.data?.data?.results?.map(
    (doc) => {
      return {
        ...doc,
        type: doc?.key,
        files: [],
        not_applicable: false,
        description: '',
      };
    },
  ) as unknown as ISupportingDocuments['documents'];

  return [supportingDocumentFields, documentConfigs];
}
