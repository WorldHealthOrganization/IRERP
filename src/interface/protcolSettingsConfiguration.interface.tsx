export interface IProtocolSettingConfiguration {
  id: ID;
  label: string;
  is_active?: boolean;
  protected?: boolean;
  key?: string;
  required?: boolean;
  display_order?: string;
  allow_multiple?: boolean;
  created_by?: ID;
  updated_at?: string;
  created_at?: string;
}

export enum ProtocolSettingConfigurationType {
  SUPPORTING_DOCUMENTS = 'supporting-documents',
  SUBMISSION_CHECKLIST = 'submission-checklist',
}
