import { UploadResponse } from '@utils/uploadFile';

export interface IDecisionLetterTemplateContext {
  key: string;
  label: string;
}

export interface IDecisionLetterTemplate {
  id: number;
  created_by_name: string;
  irc_name: string | null;
  created_at: string;
  updated_at: string;
  name: string;
  template_key:
    'irc_approval_letter' | 'irc_renewal_letter' | 'protocol_decision_letter';
  description: string;
  body: string;
  template_context: IDecisionLetterTemplateContext[];
  is_active: boolean;
  is_default: boolean;
  irc: number | null;
  created_by: number;
}

export interface IDecisionLetterTemplatePayload {
  body: string;
}

export interface IDecisionLetterTemplateVariable {
  key: string;
  label: string;
  description: string;
}

export interface IBankDetails {
  id: ID;
  bank_name: string;
  account_name: string;
  account_number: string | null;
  account_qr: UploadResponse[] | null;
  irc?: number;
}

export interface IConfigureBankDetailsPayload {
  id: ID | null;
  bank_name: string;
  account_name: string;
  account_number: string;
  account_qr?: ID[] | null;
  irc: number;
}

export type IConfigureBankDetailsListPayload = IConfigureBankDetailsPayload[];

export interface IProtocolFeePayload {
  free_for_student_protocol: boolean;
  free_for_non_student_protocol: boolean;
}
