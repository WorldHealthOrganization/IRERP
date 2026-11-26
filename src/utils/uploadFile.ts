import { IResponse, IResponseError } from '@/interface/api.interface';
import cax from '@libs/cax';
import { AxiosError, AxiosResponse } from 'axios';
import { isNotEmptyArray } from './array.utils';

export interface UploadResponse {
  id: ID;
  title: string;
  file: string;
  created_at?: string | Date;
  updated_at?: string | Date;
  created_by?: null;

  original_name?: string;
  version?: string;
  renamed_name?: string;
}

export interface UploadOptions {
  values?: UploadResponse[] | null;
  onChange?: (
    file: UploadResponse | UploadResponse[] | ID[] | null,
    err?: IResponseError | null,
  ) => void;
  multiple?: boolean;
  setLoading?: React.Dispatch<React.SetStateAction<boolean>>;
  setCurrentValue?: React.Dispatch<
    React.SetStateAction<UploadResponse[] | UploadResponse>
  >;
  idsOnly?: boolean;
  isProtected?: boolean;
}

async function upload(
  files: File[],
  {
    values,
    onChange,
    multiple = false,
    setLoading,
    isProtected = true,
    setCurrentValue,
    idsOnly = false,
  }: UploadOptions,
) {
  try {
    setLoading?.(true);
    if (files.length > 0) {
      // multiple file upload condition remove later
      // && files.length > 1
      if (multiple) {
        const uploadPromises = files.map(async (file) => {
          const formData = new FormData();
          formData.append('title', file.name);
          formData.append('file', file);
          return await cax()
            .post(`/uploads/`, formData)
            .then((res) => res?.data?.data);
        });
        const response: UploadResponse[] = await Promise.all(uploadPromises);
        if (isNotEmptyArray(values))
          response.push(...(values as UploadResponse[]));
        setCurrentValue?.(response);
        onChange?.(response, null);
        return [response, null];
      } else {
        const formData = new FormData();
        formData.append('title', files[0].name);
        formData.append('file', files[0]);
        formData.append('protected', isProtected.toString());
        const response: AxiosResponse<IResponse<UploadResponse>> =
          await cax().post(`/uploads/`, formData);
        setCurrentValue?.(response?.data?.data);
        if (idsOnly) {
          onChange?.([response?.data?.data], null);
        } else {
          onChange?.(response?.data?.data);
        }
        return response?.data?.data;
      }
    }
  } catch (err: unknown) {
    onChange?.(
      null,
      (err as AxiosError<IResponse<null>>)?.response?.data?.error,
    );
    return [null, (err as AxiosError<IResponse<null>>)?.response?.data?.error];
  } finally {
    setLoading?.(false);
  }
}

export default upload;
