import { UploadResponse } from '@utils/uploadFile';

export type AcceptableType =
  | string
  | number
  | boolean
  | null
  | undefined
  | UploadResponse
  | TrustedHTML
  | AcceptableType[]
  | {
      [key: string]: Field<AcceptableType>;
    }
  | Field<AcceptableType>[];

export interface Field<Type extends AcceptableType = AcceptableType> {
  value: Type;
  oldValue?: Type;
  withComment?: boolean;
  comments?: number;
  isEditableField?: boolean;
  withFlagged?: boolean;
}

export interface FieldsMap {
  [key: string]: Field | FieldsMap;
}
