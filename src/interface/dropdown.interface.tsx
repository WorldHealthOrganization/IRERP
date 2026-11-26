export interface IDropdown {
  id: ID;
  value: string;
  type: DropdownType;
  parent?: IDropdown | ID;
  children?: IDropdown[] | ID[];
  is_active?: boolean;
  protected?: boolean;
  key?: string;
  created_by?: ID;
  updated_at?: string;
  created_at?: string;
}

export enum DropdownType {
  RESEARCH_DOMAIN = 'research-domain',
  RESEARCH_AREA = 'research-area',
  ROLE_IN_RESEARCH = 'role-in-research',
  PARTICIPANT_CATEGORIES = 'participant-categories',
  VULNERABLE_POPULATION_FLAGS = 'vulnerable-population-flags',
  RISK_LEVEL_FOR_PARTICIPANTS = 'risk-level-for-participants',
  RISK_APPLIES = 'risk-applies',
  INFORMED_CONSENT = 'informed-consent',
  WHO_WILL_OBTAIN_CONSENT = 'who-will-obtain-consent',
  LANGUAGE_OF_THE_CONSENT_FORM = 'language-of-the-consent-form',
  HEALTH_CONDITIONS = 'health-conditions',
  PROCEDURE_CODING = 'procedure-coding',
  RECRUITMENT_STATUS = 'recruitment-status',
  STUDY_DESIGN_INTERVENTIONAL = 'study-design-interventional',
  STUDY_DESIGN_OBSERVATIONAL = 'study-design-observational',
  SEQUENCE_GENERATOR = 'sequence-generator',
  ALLOCATION_CONCEALED = 'allocation-concealment',
  MASKING = 'masking',
  TRIAL_PHASE = 'trial-phase',
  PURPOSE_OF_STUDY = 'purpose-of-study',
  EXEMPT_REVIEW_REASON = 'exempt_review_reason',
  EXEMPT_FROM_REVIEW = 'exempt_from_review',
  EXPEDITED_REVIEW = 'expedited_review',
  FULL_BOARD_REVIEW = 'full_board_review',

  Study_Type_Interventional = 'study_type_interventional',
  Study_Type_Observational = 'study_type_observational',
}
