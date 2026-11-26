import {
  PAYMENT_STATUS,
  POST_APPROVAL_REPORT_ROUTE_TYPES,
  PROTOCOL_DECISION_TYPES,
  PROTOCOL_FORM_ROUTE_STEPS,
  PROTOCOL_FORM_SUBMISSION_TYPE,
  PROTOCOL_REVIEW_ROUTE_STEPS,
  PROTOCOL_REVIEW_STATUS,
  PROTOCOL_REVIEW_TYPES,
  PROTOCOL_REVIEWER_ROLES,
  PROTOCOL_REVIEWER_STATUS,
  PROTOCOL_STAGES,
  PROTOCOL_STATUS,
  RESEARCH_TEAM_CONTACT_CHOICES,
  RESEARCH_TEAM_MEMBER_ROLE,
  ROLES,
  STUDY_DESIGN_TYPES,
} from '@/constants/protocols';
import { AboutYourResearchSchema } from '@/validations/protocol/aboutYourResearch.validation';
import { EthicsAndRiskAssessmentSchema } from '@/validations/protocol/ethicsAndRiskAssessment.validation';
import { ImplementationPlanSchema } from '@/validations/protocol/implementationPlan.validation';
import {
  methodologySchema,
  sexOptions,
} from '@/validations/protocol/methodology.validation';
import protocolValdationSchema from '@/validations/protocol/protocol.validation';
import { researchTeamSchema } from '@/validations/protocol/researchTeamAndContact.validation';
import { SponsorAndBudgetSchema } from '@/validations/protocol/sponsorAndBudget.validation';
import z from 'zod';
import type { Field, FieldsMap } from './fields.interface';

// About your research
import { protocolRoutingSummarySchema } from '@/validations/protocol/protocolRoutingSummary.validation';
import { supportingDocumentSchema } from '@/validations/protocol/supportingDocument.validation';
import { UploadResponse } from '@utils/uploadFile';
import { Comment } from './comment.interface';

export type TAboutYourResearchForm = z.infer<typeof AboutYourResearchSchema>;
export type TResearchTeamAndContactForm = z.infer<typeof researchTeamSchema>;
export type TMethodologyForm = z.infer<typeof methodologySchema>;
export type TEthicsAndRiskAssesmentForm = z.infer<
  typeof EthicsAndRiskAssessmentSchema
>;
export type TImplementationPlanForm = z.infer<
  ReturnType<typeof ImplementationPlanSchema>
>;
export type TSponsorAndBudgetForm = z.infer<typeof SponsorAndBudgetSchema>;
export type TSupportingDocumentForm = z.infer<typeof supportingDocumentSchema>;
export type TProtocolRoutingForm = z.infer<typeof protocolRoutingSummarySchema>;

// About Your Research
export interface IDecisionLetterFile {
  id: ID;
  title: string;
  file: string;
  uploaded_by: string | null;
  uploaded_at: string;
}

export interface IAboutYourResearch {
  id: ID;
  scientific_title: string;
  decision_letter: string;
  // A letter uploaded by the secretariat in place of the generated one
  decision_letter_file?: IDecisionLetterFile | null;
  public_title: string;
  protocol_num: string;
  introduction: string;
  key_institution: string;
  research_registry_number: string;
  objectives: string;
  introduction_background: string;
  introduction_objective: string;
  methods: string;
  expected_outcomes: string;
  research_domain: string[];
  research_area: string[];
  health_conditions: string[];
  health_conditions_not_applicable: boolean;
  procedure_coding_not_applicable: boolean;
  procedure_coding: string[];
  keywords: string[] | string;
  created_at: string;
  updated_at: string;
  secondary_ids: {
    id: ID;
    created_at: string;
    updated_at: string;
    issuing_authority: string;
    identifier_number: string;
    protocol: ID;
  }[];
  submission_date: string;
  created_by: {
    fullname: string;
    email: string;
    image: string;
  };
  irc_name: string;
  stage: string;
  status: string;
  active_submission: ID;
  is_marked_for_meeting: boolean;
  secondary_id_number_not_applicable: boolean;
  is_marked_for_visit: boolean;
  meeting_feedback: string;
  meeting_outcome?: IMeetingOutcome | null;
  is_applicable_for_meeting: boolean;
  has_conflict_of_interest_for_secretary?: boolean;
  decision: PROTOCOL_DECISION_TYPES;
  inactivation_date: string;
  role_in_protocol: ROLES;
  assigned_irc: ID;
  other_justification: string;
  review_justification: string;
  review_type: PROTOCOL_REVIEW_TYPES;
  protocol_submission_fee: string;
  protocol_submission_fee_remarks: string;
  currency?: string;
}
export interface IAboutYourResearchFields extends FieldsMap {
  scientific_title: Field<string>;
  public_title: Field<string>;

  introduction: Field<string>;
  objectives: Field<string>;
  introduction_background: Field<string>;
  introduction_objective: Field<string>;

  methods: Field<string>;
  expected_outcomes: Field<string>;
  research_domain: Field<string[]>;
  research_area: Field<string[]>;
  health_conditions: Field<string[]>;
  health_conditions_not_applicable: Field<boolean>;
  secondary_id_number_not_applicable: Field<boolean>;
  procedure_coding_not_applicable: Field<boolean>;
  procedure_coding: Field<string[]>;
  keywords: Field<string[]>;
  secondary_ids: Field<{
    issuing_authority: Field<string>;
    identifier_number: Field<string>;
  }>;
}

// Whole protocol

// research teams & contact info
export interface IResearchTeamAndContactInfo {
  id: ID;
  protocol: ID;
  role: ID;
  role_other?: string;
  is_student_research: boolean;
  student_institution?: string;
  student_institution_country?: string | null;
  academic_degree?: ID;
  academic_degree_other?: string;
  members: ResearchTeamMember[];
  team_public_contact_person: RESEARCH_TEAM_CONTACT_CHOICES;
  team_scientific_contact_person: RESEARCH_TEAM_CONTACT_CHOICES;
  contact_consent?: boolean;
  platform_nationality: string;
}
export interface IResearchTeamAndContactInfoFields extends FieldsMap {
  id: Field<ID | undefined>;
  protocol: Field<ID | null>;
  role: Field<ID | null>;
  role_other: Field<string | undefined>;
  is_student_research: Field<'true' | 'false'>;
  student_institution: Field<string | undefined>;
  student_institution_country: Field<string | null>;
  academic_degree: Field<ID | undefined>;
  academic_degree_other: Field<string | undefined>;
  [RESEARCH_TEAM_MEMBER_ROLE.SUPERVISORS]: Field<ResearchTeamMemberField[]>;
  [RESEARCH_TEAM_MEMBER_ROLE.PRINCIPAL_INVESTIGATOR]: Field<
    ResearchTeamMemberField[]
  >;
  [RESEARCH_TEAM_MEMBER_ROLE.CO_PRINCIPAL_INVESTIGATOR]: Field<
    ResearchTeamMemberField[]
  >;
  [RESEARCH_TEAM_MEMBER_ROLE.CO_INVESTIGATOR]: Field<ResearchTeamMemberField[]>;
  team_public_contact_person: Field<RESEARCH_TEAM_CONTACT_CHOICES>;
  [RESEARCH_TEAM_MEMBER_ROLE.PUBLIC_CONTACT_PERSON]: Field<
    ResearchTeamMemberField[]
  >;
  team_scientific_contact_person: Field<RESEARCH_TEAM_CONTACT_CHOICES>;
  [RESEARCH_TEAM_MEMBER_ROLE.SCIENTIFIC_CONTACT_PERSON]: Field<
    ResearchTeamMemberField[]
  >;
  contact_consent: Field<boolean>;
  platform_nationality: Field<string>;
  resume_url: Field<string>;
}
// Methodology
export interface IMethodology {
  id: ID;
  protocol: ID;
  study_type: STUDY_DESIGN_TYPES;
  study_design: string | null;
  dda_approved_file: {
    title: string;
    files: UploadResponse[] | ID[];
  }[];
  dda_not_applicable: boolean;
  dda_reason: string | null;
  add_questionnaire: {
    title: string;
    files: UploadResponse[] | ID[];
  }[];
  data_monitoring_file: {
    title: string;
    files: UploadResponse[] | ID[];
  };
  sample_size_file: UploadResponse[] | ID[];
  sample_size_not_applicable: boolean;
  add_questionnaire_not_applicable: boolean;
  data_monitoring_not_applicable: boolean;
  study_design_other: string | null;
  study_design_description?: string | null;
  purpose_of_study_value: string | null;
  purpose_of_study: string[];
  data_collection: string | null;
  data_analysis: string | null;
  data_management: string | null;
  is_clinical_trial: string | boolean | null;
  has_data_monitoring: string | boolean | null;
  sample_size_justification: string | null;
  purpose_of_study_other: string;
  masking: string | null;
  intervention_name: string | null;
  intervention_description: string | null;
  intervention_control_arm_desc: string | null;
  blinding: string | null;
  trial_phase: string | null;
  allocation_concealment: string | null;
  allocation_concealment_other: string | null;
  sequence_generator: string | null;
  sequence_generator_other: string | null;
  inclusive_demographics: string | null;
  inclusion_min_age: number;
  inclusion_max_age: number;
  inclusion_sex: (typeof sexOptions)[number];
  exclusive_demographics: string | null;
  exclusion_min_age: number;
  exclusion_max_age: number;
  exclusion_sex: (typeof sexOptions)[number];
  sample_size_local: number;
  sample_size_global: number;
  intervention_detail: {
    name: string;
    description: string;
    control_arm_description: string;
  };
  primary_outcome: {
    type: string;
    name: string;
    metric: string;
    time_frame: string;
  };
  secondary_outcomes: {
    type: string;
    name: string;
    metric: string;
    time_frame: string;
  }[];
  secondary_outcome_not_applicable: boolean;
  study_design_display: string;
}
export interface IMethodologyFields extends FieldsMap {
  protocol: Field<ID | null>;
  study_type: Field<'interventional' | 'observational'>;
  study_design: Field<string | null>;
  dda_approved_file: Field<
    {
      title: Field<string>;
      files: Field<UploadResponse[] | ID[]>;
    }[]
  >;
  dda_not_applicable: Field<boolean>;
  dda_reason: Field<string | null>;
  add_questionnaire: Field<
    {
      title: Field<string>;
      files: Field<UploadResponse[] | ID[]>;
    }[]
  >;
  data_monitoring_file: Field<
    {
      title: Field<string>;
      files: Field<UploadResponse[] | ID[]>;
    }[]
  >;
  sample_size_file: Field<UploadResponse[] | ID[]>;
  sample_size_not_applicable: Field<boolean>;
  add_questionnaire_not_applicable: Field<boolean>;
  data_monitoring_not_applicable: Field<boolean>;
  study_design_other: Field<string | null>;
  study_design_description: Field<string | null>;
  purpose_of_study: Field<string[]>;
  intervention_name: Field<string>;
  intervention_description: Field<string>;
  intervention_control_arm_desc: Field<string | null>;
  purpose_of_study_other: Field<string>;
  purpose_of_study_value: Field<string>;
  is_clinical_trial: Field<string | null>;
  has_data_monitoring: Field<string | null>;
  data_management: Field<string | null>;
  data_collection: Field<string | null>;
  data_analysis: Field<string | null>;
  limitation_and_bias: Field<string | null>;
  masking: Field<string | null>;
  trial_phase: Field<string | null>;
  allocation_concealment: Field<string | null>;
  allocation_concealment_other: Field<string | null>;
  sequence_generator: Field<string | null>;
  sample_size_justification: Field<string | null>;
  sequence_generator_other: Field<string | null>;
  inclusive_demographics: Field<string>;
  inclusion_min_age: Field<number>;
  inclusion_max_age: Field<number>;
  inclusion_sex: Field<(typeof sexOptions)[number]>;
  exclusive_demographics: Field<string>;
  exclusion_min_age: Field<number>;
  exclusion_max_age: Field<number>;
  exclusion_sex: Field<(typeof sexOptions)[number]>;
  sample_size_local: Field<number>;
  sample_size_global: Field<number>;
  primary_outcome: Field<{
    type: Field<string>;
    name: Field<string>;
    metric: Field<string>;
    time_frame: Field<string>;
  }>;
  secondary_outcomes: Field<
    {
      type: Field<string>;
      name: Field<string>;
      metric: Field<string>;
      time_frame: Field<string>;
    }[]
  >;
  secondary_outcome_not_applicable: Field<boolean>;
}
//ethics & risk assessment
export interface IEthicsAndRiskAssessment {
  id: ID;
  protocol: ID;
  has_human_subjects: string;
  participant_involved: string[];
  has_safeguard: string;
  vulnerable_group: string[];
  safeguard: string;
  has_informed_consent: string;
  consent_description: string;
  communication_of_changes: string;
  confidentiality_of_data: string;
  other_language: string;
  use_of_new_medical_treatment: string;
  medical_treatment_until_causality: 'yes' | 'no' | 'not_applicable';
  aefi_compensation: 'yes' | 'no' | 'not_applicable';
  reimbursement_incentive: string;
  shipping_reason: string | null;
  reimbursement_inducement: string;
  reimbursement_expenditure: string;
  compensation_plan_description: string;
  other_consent_obtainer: string;
  other_participant_category: string;
  other_participant_cost_bearer: string;
  participant_cost_bearer: string[];
  collection_of_sensitive_data: string;
  use_of_assisted_reproductive_tech: string;
  genetic_genomic_research: string;
  stem_cell_research: string;
  biosafety_risk: string;
  anticipated_benefits: string[];
  is_shipped_outside: string;
  consent_document: {
    title: string;
    files: UploadResponse[] | ID[];
  }[];
  consent_document_in_local_language: UploadResponse[] | ID[];
  compensation_plan: {
    title: string;
    files: UploadResponse[] | ID[];
  };
  type_of_consents:
    | {
        id: ID;
        value: string;
      }[]
    | ID[];
  type_of_consents__value: string[];
  consent_obtainers:
    | {
        id: ID;
        value: string;
      }[]
    | ID[];
  consent_obtainers__value: string[];
  language_of_consent:
    | {
        id: ID;
        value: string;
      }[]
    | ID[];
  participant_risk_level:
    | {
        id: ID;
        value: string;
      }
    | ID;
  participant_category:
    | {
        id: ID;
        value: string;
      }
    | ID;
  language_of_consent__value: string[];
  risk_applies_to:
    | {
        id: ID;
        value: string;
      }[]
    | ID[];
  participant_risk_level__value: string;
  participant_category__value: string[];
  risk_applies_to__value: string[];
  involvement_of_pain: string;
  consent_obtainer_specify: string;
  collection_bio_samples: string;
  use_of_ionizing_radiation: string;
  additional_language: string;
  costs_bearer_specify: string;
  free_treatment: 'yes' | 'no' | 'not_applicable';
  sae_compensation_normal: string;
  sae_compensation_serious: string;
  medical_treatment_established: 'yes' | 'no' | 'not_applicable';
  ancillary_care: 'yes' | 'no' | 'not_applicable';
  has_conflict_of_interest: 'yes' | 'no' | 'not_sure';
  conflict_of_interest_description: string;
  compensation_plan_not_applicable: boolean;
  compensation_plan_not_applicable__value: string;
}
export interface IEthicsAndRiskAssessmentFields extends FieldsMap {
  protocol: Field<ID | null>;
  has_human_subjects: Field<string>;
  participant_involved: Field<ID[]>;
  has_safeguard: Field<string>;
  vulnerable_group: Field<ID[]>;
  safeguard: Field<string>;
  consent_description: Field<string>;
  has_informed_consent: Field<string>;
  communication_of_changes: Field<string>;
  confidentiality_of_data: Field<string>;
  reimbursement_incentive: Field<string>;
  reimbursement_inducement: Field<string>;
  other_language: Field<string>;
  reimbursement_expenditure: Field<string>;
  participant_cost_bearer: Field<string[]>;
  consent_document: Field<
    {
      title: Field<string>;
      files: Field<UploadResponse[] | ID[]>;
    }[]
  >;
  compensation_plan: Field<
    {
      title: Field<string>;
      files: Field<UploadResponse[] | ID[]>;
    }[]
  >;
  participant_category: Field<string[]>;
  other_consent_obtainer: Field<string>;
  other_participant_category: Field<string>;
  use_of_new_medical_treatment: Field<string>;
  other_participant_cost_bearer: Field<string>;
  collection_bio_samples: Field<string>;
  is_shipped_outside: Field<string>;
  shipping_reason: Field<string | null>;
  use_of_ionizing_radiation: Field<string>;
  involvement_of_pain: Field<string>;
  collection_of_sensitive_data: Field<string>;
  use_of_assisted_reproductive_tech: Field<string>;
  genetic_genomic_research: Field<string>;
  stem_cell_research: Field<string>;
  biosafety_risk: Field<string>;
  participant_risk_level: Field<ID | null>;
  risk_applies_to: Field<ID[]>;
  anticipated_benefits: Field<string[]>;
  costs_bearer_specify: Field<string>;
  free_treatment: Field<string>;
  aefi_compensation: Field<string>;
  sae_compensation_normal: Field<string>;
  sae_compensation_serious: Field<string>;
  medical_treatment_established: Field<string>; // maps to medical_treatment_until_causality
  ancillary_care: Field<string>;
  medical_treatment_until_causality: Field<string>;
  type_of_consents: Field<ID[]>;
  consent_obtainers: Field<ID[]>;
  consent_obtainer_specify: Field<string>;
  language_of_consent: Field<ID[]>;
  additional_language: Field<string>;
  has_conflict_of_interest: Field<string>;
  conflict_of_interest_description: Field<string>; // maps to declaration_of_coi
  type_of_consents__value: Field<string[]>;
  consent_obtainers__value: Field<string[]>;
  language_of_consent__value: Field<string[]>;
  risk_applies_to__value: Field<string[]>;
  participant_category__value: Field<string[]>;
  consent_document_in_local_language: Field<
    {
      title: Field<string>;
      files: Field<UploadResponse[] | ID[]>;
    }[]
  >;
  compensation_plan_description: Field<string>;
  compensation_plan_not_applicable: Field<boolean>;
  compensation_plan_not_applicable__value: Field<string>;
}

// Implementation Plan
export interface IImplementaionPlan {
  protocol: ID;
  id: ID;
  enrollment_start_date?: string;
  enrollment_completion_date?: string;
  study_completion_date?: string;
  recruitment_status?: string;
  recruitment_status_display?: string;
  recruitment_status_other?: string;
  // 2. Countries of Recruitment
  is_multi_country_research?: boolean;
  research_countries?: string[];
  // 3. Research Site Details
  nationwide_site?: string;
  nationwide_site_display?: string;
  research_implementation_place?: string;
  research_implementation_type?: string;
  provinces?: string[];
  is_multisite?: string;
  provinces_name?: string[];
  countries_name?: string[];
  site_institutions?: {
    id: ID;
    institution?: string;
    institution_name?: string;
    name?: string;
    no_bed_not_aplicable?: boolean;
    no_bed?: number;
    contact_person_name?: string;
    is_key_institute?: boolean;
    contact_person_email?: string;
    contact_person_phone?: string;
    protocol: ID;
    irc__name?: string;
  }[];
}

export interface IImplementaionPlanFields extends FieldsMap {
  id: Field<ID | undefined>;
  protocol: Field<ID | null>;
  enrollment_start_date: Field<string>;
  enrollment_completion_date: Field<string>;
  study_completion_date: Field<string>;
  recruitment_status: Field<string>;
  recruitment_status_other: Field<string>;
  // 2. Countries of Recruitment
  is_multi_country_research: Field<string>;
  research_countries: Field<string[]>;
  countries_name: Field<string[]>;

  // 3. Research Site Details
  nationwide_site: Field<string>;
  research_implementation_place: Field<string>;
  research_implementation_type: Field<string>;
  provinces: Field<string[]>;
  provinces_name: Field<string[]>;
  is_multisite: Field<string>;
  site_institutions: Field<
    {
      institution: Field<string>;
      name: Field<string>;
      no_bed_not_aplicable: Field<boolean>;
      no_bed: Field<number>;
      is_key_institute?: Field<boolean>;
      contact_person_name: Field<string>;
      contact_person_email: Field<string>;
      contact_person_phone: Field<string>;
    }[]
  >;
}

// sponsor and budget

export interface ISponsorAndBudget {
  protocol: ID;
  id: ID;
  is_self_sponsored: boolean | string;
  source_of_funding: string;
  total_budget: number;
  total_budget_currency: string;
  self_funding_local_budget_currency: string;
  is_secondary_sponsor: boolean;
  sponsors: {
    sponsor?: string;
    type?: string;
    name?: string;
    country?: string;
    state?: string;
    district?: string;
    address?: string;
    estimated_budget?: number;
    estimated_budget_currency?: string;
    local_budget?: number;
    local_budget_currency?: string;
    not_applicable_reason?: string;
    sponsor_file_not_applicable?: boolean;
    sponser_file_not_applicable__value?: string;
    primary_sponsor_file: {
      title: string;
      files: UploadResponse[] | ID[];
    }[];
  }[];
  budget_breakdown: string;
}

export interface ISponsorAndBudgetFields extends FieldsMap {
  id: Field<ID | undefined>;
  protocol: Field<ID | null>;
  is_self_sponsored: Field<string>;
  source_of_funding: Field<string>;
  total_budget: Field<number>;
  total_budget_currency: Field<string>;
  self_funding_local_budget_currency: Field<string>;
  is_secondary_sponsor: Field<boolean>;

  sponsors: Field<
    {
      sponsor: Field<string>;
      type: Field<string>;
      name: Field<string>;
      country: Field<string>;
      state: Field<string>;
      district: Field<string>;
      estimated_budget: Field<number>;
      estimated_budget_currency: Field<string>;
      local_budget: Field<number>;
      local_budget_currency: Field<string>;
      not_applicable_reason: Field<string>;
      sponsor_file_not_applicable: Field<boolean>;
      primary_sponsor_file: Field<
        {
          title: Field<string>;
          files: Field<UploadResponse[] | ID[]>;
        }[]
      >;
      sponser_file_not_applicable__value: Field<string>;
    }[]
  >;
  budget_breakdown: Field<string>;
}

// Supporting Documents
export interface IAdditionalDocument {
  title: string;
  files: UploadResponse[] | ID[];
}
export interface ISupportingDocuments {
  protocol: ID;
  main_protocol: UploadResponse[];
  additional_documents: IAdditionalDocument[];
  documents: {
    id: ID;
    label: string;
    type: string;
    not_applicable: boolean;
    key: string | null;
    files: UploadResponse[] | ID[];
    description: string;
  }[];
  other_protocols: UploadResponse[];
}

export interface ISupportingDocumentFields extends FieldsMap {
  protocol: Field<ID>;
  other_protocols: Field<UploadResponse[]>;
  additional_documents: Field<
    {
      title: Field<string>;
      files: Field<UploadResponse[] | ID[]>;
    }[]
  >;
  documents: Field<
    {
      type: Field<string>;
      label: Field<string>;
      not_applicable: Field<boolean>;
      files: Field<UploadResponse[] | ID[]>;
      description: Field<string>;
    }[]
  >;
}
// Payment
export interface IPayment {
  id?: ID;
  protocol: ID;
  payment_method: string;
  payment_proof: UploadResponse[] | ID[];
  currency: string;
  transaction_amount: string | number;
  transaction_date: Date;
  remarks: string;
  protocol_submission_fee: number | string;
  protocol_submission_fee_remarks: string;
  payment_status: PAYMENT_STATUS;
  deposited_by?: string;
  verifier_remarks?: string;
  /** A verification was reverted to pending (fee list / fee details) */
  is_reverted?: boolean;
  verified_date?: string | null;
  updated_by?: {
    fullname: string;
    image: string;
    email: string;
    role: string;
  };
}
export interface IPaymentFields extends FieldsMap {
  protocol: Field<ID>;
  submission_fee: Field<number>;
  protocol_submission_fee: Field<number | string>;
  payment_method: Field<string>;
  payment_proof: Field<UploadResponse[] | ID[]>;
  currency: Field<string>;
  transaction_amount: Field<string | number>;
  transaction_date: Field<string>;
  remarks: Field<string>;
  protocol_submission_fee_remarks: Field<string>;
  payment_status: Field<PAYMENT_STATUS>;
}

export interface IPaymentAlertActionParams {
  route_key: string;
  id: number;
  type: string;
  step: string;
  action_title: string;
}

export interface IPaymentAlert {
  id: ID;
  title: string;
  message: string;
  is_read: boolean;
  notification_type: string;
  action_params: IPaymentAlertActionParams | null;
  created_at: string;
}
// Protocol routing
export interface IProtocolRouting {
  protocol: ID;
  assigned_irc: string;
  confirm_ethical_compliance: boolean;
  submission_note?: string | null | undefined;
}

export interface IProtocolRoutingFields extends FieldsMap {
  protocol: Field<ID>;
  assigned_irc: Field<string>;
  confirm_ethical_compliance: Field<boolean>;
  submission_note: Field<string>;
  site_ircs: Field<string[]>;
  irc_name: Field<string>;
  routing_reason: Field<string>;
}

export interface IProtocolSummary {
  protocol_num: string;
  submission_date: string;
  irc_name: string;
  public_title: string;
  status: PROTOCOL_STATUS;
  stage: PROTOCOL_STAGES;
  created_by: string;
  study_type: STUDY_DESIGN_TYPES;
  study_design: string;
  has_conflict_of_interest: boolean;
  risk_level: string;
  total_budget: string;
  is_student_research: boolean;
  currency: string;
  routing_reason: string;
  is_amendment: boolean;
  created_by_id: ID;
  chairman_id: ID;
  study_sites: Record<string, unknown>[];
  free_for_student_protocol: boolean;
  free_for_non_student_protocol: boolean;
  academic_degree: string | null;
  is_foreign_researcher: boolean;
  pi_affiliation_institute: string;
  pi_affiliation_address?: string;
  site_institutions: {
    id: ID;
    name: string;
    address: string;
  }[];
  reassign_ms: boolean;
}

export type ResearchTeamMember = {
  id?: ID;
  is_user: boolean;
  profile?: string;
  first_name?: string;
  middle_name?: string;
  last_name?: string;
  email?: string;
  phone?: string;
  title?: string;
  nationality?: string;
  address?: string;
  type: RESEARCH_TEAM_MEMBER_ROLE;
  cv?: UploadResponse[];
  ethics_training?: UploadResponse[];
  resume_url?: string;
  training_certificates: {
    id: ID;
    files: UploadResponse[];
    label: string;
  }[];
};

export type ResearchTeamMemberField = {
  [k in keyof ResearchTeamMember]: Field<ResearchTeamMember[k]>;
};
export interface IProtocolPermissions {
  role: ROLES;
  can_comment: boolean;
  can_delete: boolean;
  can_read: boolean;
  can_update: boolean;
  can_write: boolean;
  can_read_comment: boolean;
  can_editanddeletecomment: boolean;
}

export type IGrandProtocolFormFields = {
  about: IAboutYourResearchFields;
  research_team: IResearchTeamAndContactInfoFields;
  ethics: IEthicsAndRiskAssessmentFields;
  methodology: IMethodologyFields;
  implementation_plan: IImplementaionPlanFields;
  sponsorship_budget: ISponsorAndBudgetFields;
  routing: IProtocolRoutingFields;
  payment: IPaymentFields;
  supporting_documents: ISupportingDocumentFields;
};

export interface IReviewAndApproval {
  has_assigned_ms: boolean;
  assigned_ms_fullname: string;
  ms_assigned_date: string;
  profile_img: UploadResponse[];
  ms_email: string;
  review_type: PROTOCOL_REVIEW_TYPES;
  // The IRC lets expedited protocols be marked for a board meeting before approval
  expedited_meeting_enabled?: boolean;
  review_justification: string;
  other_justification: string;
  assigned_ms: ID;
  has_same_assigned_secretary: boolean;
  site_secretary_ids: ID[];
  // Where the review stands while under review (next action key, e.g. reviews_in)
  review_state?: {
    key: string;
    progress?: string | null;
    decision?: string | null;
  } | null;
  // The IRC's draft or scheduled board meeting, while the protocol is under review
  open_meeting?: IOpenMeeting | null;
  resubmission?: { resubmitted_at: string | null; round: number } | null;
}

export interface IOpenMeeting {
  id: ID;
  irc: ID;
  title: string;
  status: 'draft' | 'scheduled';
  meeting_date: string;
  meeting_time: string | null;
  has_unconfirmed_changes: boolean;
  // This protocol was added to the scheduled meeting and waits for confirmation
  is_pending_for_protocol: boolean;
  includes_protocol: boolean;
  // Only the IRC's secretaries act on the meeting; others see one they are invited to
  can_manage: boolean;
  is_invited: boolean;
  // A scheduled meeting whose date is over: it is completed, not added to
  is_date_passed: boolean;
  location: string | null;
  location_link: string | null;
}

export interface IProtocolTabPermissions {
  allow_access_research_team: boolean;
  allow_access_sponsor: boolean;
}

export interface IProtocolCOI {
  i_have_coi: boolean;
  can_declare: boolean;
  no_eligible_member: boolean;
  chairman_has_coi: boolean;
  is_acting_secretary: boolean;
  acting_secretary_left: boolean;
  can_take_over: boolean;
  conflicted_profile_ids: ID[];
  declaration: {
    declared_by: string;
    reason: string;
    declared_at: string;
    acting_secretary: string;
  } | null;
}

export interface ICOIActingSecretaryOption {
  id: ID;
  profile_id: ID;
  fullname: string;
  image: string | null;
  role: string;
  role_display: string;
}

export interface ICOIOptions {
  can_declare: boolean;
  members: ICOIActingSecretaryOption[];
  erb: { id: ID; name: string } | null;
}

// Whole protocol
export type IGrandProtocol = {
  id: ID;
  summary: IProtocolSummary;
  about: IAboutYourResearch;
  research_team: IResearchTeamAndContactInfo;
  methodology: IMethodology;
  ethics: IEthicsAndRiskAssessment;
  implementation_plan: IImplementaionPlan;
  sponsorship_budget: ISponsorAndBudget;
  supporting_documents: ISupportingDocuments;
  payment: IPayment;
  routing: IProtocolRouting;
  review_and_approval: IReviewAndApproval;
  permissions: IProtocolPermissions;
  tab_permissions: IProtocolTabPermissions;
  coi?: IProtocolCOI;
};

export interface IProtocolFeeCreatedBy {
  email: string;
  fullname: string;
  image: string;
}

export interface IProtocolFeeResearchTeamMember {
  type: string;
  first_name: string;
  middle_name: string;
  last_name: string;
}

export interface IProtocolFeeItem {
  id: ID;
  protocol_num: string;
  scientific_title: string | null;
  protocol_type: string | null;
  submission_type: string | null;
  /** Name, email, phone and affiliation, as in the protocol list */
  primary_investigators?: PrincipleInvestigatorValues;
  created_by: IProtocolFeeCreatedBy;
  payment: IPayment | null;
  research_team: {
    members: IProtocolFeeResearchTeamMember[];
  };
  routing_reason: string;
}

export interface IProtocolFeeDetail extends IProtocolFeeItem {
  payment_detail: IPayment;
  sponsorship_budget: ISponsorAndBudget;
}

export type IProtocolForm = z.infer<typeof protocolValdationSchema>;

export type IProtocol = Prettify<
  IAboutYourResearch &
    IResearchTeamAndContactInfo &
    IMethodology &
    IImplementaionPlan &
    ISponsorAndBudget &
    IProtocolRouting &
    ISupportingDocuments & {
      protocol_num: string;
      stage: PROTOCOL_STAGES;
      status: PROTOCOL_STATUS;
    }
>;

type PrincipleInvestigatorValues = {
  id: string;
  fullname: string;
  phone: string;
  nationality: string;
  ethics_training: string[] | string;
  email: string;
  type: string;
  pi_status: string;
  affiliation: string[];
}[];

/** The IRC secretary's next action on a protocol (secretary / secretary admin / admin views) */
export interface IProtocolNextAction {
  key: string;
  /** action: the lead secretary has to act; waiting: waiting on someone else */
  group: 'action' | 'waiting';
  label: string;
  hint: string;
  /** e.g. "2/3 submitted" while reviews are in progress */
  progress?: string;
  lead_name: string | null;
  stage: string | null;
  /** The viewer can act on it (lead secretary, or an unassigned new submission) */
  is_my_action: boolean;
}

export type TReviewProgressStatus =
  | 'invited'
  | 'in_review'
  | 'overdue'
  | 'submitted'
  | 'declined'
  | 'awaiting_reassign';

/**
 * Assistant secretary status: screening is theirs to finish
 * (working/completed); under review their review is optional
 * (optional/reviewed).
 */
export type TAsstSecretaryProgressStatus =
  'working' | 'completed' | 'optional' | 'reviewed';

/** An assistant secretary or reviewer on the protocol, for the review progress avatars */
export interface IReviewProgressPerson<TStatus extends string = string> {
  profile_id: ID;
  name: string;
  image: string | null;
  status: TStatus;
  assigned_date: string | null;
  deadline: string | null;
  submitted_date: string | null;
  decision: string | null;
}

export interface IProtocolReviewProgress {
  asst_secretary: IReviewProgressPerson<TAsstSecretaryProgressStatus> | null;
  reviewers: IReviewProgressPerson<TReviewProgressStatus>[];
  submitted: number;
  total: number;
}

export type IProtocolListItem = Prettify<
  IAboutYourResearch & {
    protocol_type: string;
    status: PROTOCOL_STATUS;
    stage: PROTOCOL_STAGES;
    irc: string;
    is_amendment: boolean;
    health_conditions: string[];
    role: string;
    research_date: string;
    review_type: PROTOCOL_REVIEW_TYPES;
    approval_stage: string;
    geographic_area: string;
    primary_investigators: PrincipleInvestigatorValues;
    approved_date: string;
    implementing_institute: string;
    approval_date: string;
    rejected_date: string;
    inactive_date: string;
    recruitment_status: string;
    assigned_date: string;
    approved_on: string;
    study_completion_date: string;
    // submission_type: PROTOCOL_SUBMISSION_TYPE;
    site_ircs: string[];
    is_self_sponsored: boolean;
    is_student_research: boolean;
    sponsors: string;
    payment_status: PAYMENT_STATUS;
    submission_type: string;
    has_assigned_secretary: boolean;
    has_assigned_ast_secretary: boolean;
    has_assigned_reviewer: boolean;
    is_clinical_trial?: boolean;
    next_action?: IProtocolNextAction | null;
    review_progress?: IProtocolReviewProgress | null;
    /** The user's review deadline (Assigned Protocols list only) */
    deadline?: string | null;
    /**
     * The user's role on the protocol (Assigned Protocols list only): an assistant
     * secretary sees the secretary's next action and review progress, a reviewer
     * only their own action
     */
    assigned_as?:
      'assistant_secretary' | 'reviewer' | 'acting_secretary' | null;
    /** False when the reviewer may not see the research team (Assigned Protocols list only) */
    can_view_research_team?: boolean;
    research_timeline: {
      enrollment_completion_date: string;
      enrollment_start_date: string;
      study_completion_date: string;
    };
    academic_degree: string | null;
    academic_degree_other: string | null;
    payment_method: string | null;
    payment_display: { status: string; method: string } | null;
    has_new_comment: boolean;
    protocol_type_display: {
      protocol_type: string;
      study_design: string | null;
      is_clinical_trial: boolean;
    };
    protocol_status_label?: string;
  }
>;

export interface PublicProtocolListItem {
  id: ID;
  irc?: string;
  public_title?: string;
  scientific_title?: string;
  keywords?: string[];
  protocol_num?: string;
  status?: string;
  protocol_status_label?: string;
  health_conditions?: string[];
  procedure_coding?: string[];
  research_domain?: string[];
  research_area?: string[];
  recruitment_status?: string;
  geographic_area?: string;
  implementing_institute?: string;
  protocol_type?: string;
  research_registry_number?: string;
  research_date?: string;
  serial_no?: number;
}

export interface ProtocolFormParams extends Record<string, string | undefined> {
  id?: string;
  step: PROTOCOL_FORM_ROUTE_STEPS;
  type: PROTOCOL_FORM_SUBMISSION_TYPE;
}

export interface ProtocolReviewParams extends Record<
  string,
  string | undefined
> {
  id: string;
  step: PROTOCOL_REVIEW_ROUTE_STEPS;
  type: PROTOCOL_FORM_SUBMISSION_TYPE;
  'report-type': POST_APPROVAL_REPORT_ROUTE_TYPES;
}

export interface ProtocolPostApprovalParams extends Record<
  string,
  string | undefined
> {
  id: string;
  reportType: POST_APPROVAL_REPORT_ROUTE_TYPES;
}

export interface ISupportingDocumentConfig {
  id: number;
  key: string;
  label: string;
  required: boolean;
  allow_multiple: boolean;
  display_order: number;
  mime_type: string[];
  is_active: boolean;
  protected: boolean;
}

export interface ISupportingDocumentChecklistConfig {
  id: number;
  key: string;
  label: string;
  display_order: number;
  is_active: boolean;
  protected: boolean;
}

export interface IProtocolSystemValidation {
  title: string;
  error: string[];
}

//? MISCELLANEOUS TYPES

export interface ProtocolFormParams extends Record<string, string | undefined> {
  id?: string;
  step: PROTOCOL_FORM_ROUTE_STEPS;
  type: PROTOCOL_FORM_SUBMISSION_TYPE;
}

interface IRC {
  id: ID;
  name: string;
  district?: string | null;
  irc_status: string;
  institution: number;
  committee: number;
  country: string;
}

export type IProtocolIRC = {
  ircs: IRC[];
  reason: string;
  site_ircs: IRC[];
};

// PROTOCOL REVIEWER TYPES
export interface IProtocolReviewer {
  id: ID;
  reviewer_name: string;
  reviewer_email: string;
  reviewer_img: string;
  created_at: string;
  updated_at: string;
  reviewer_role: PROTOCOL_REVIEWER_ROLES;
  assigned_date: string;
  deadline: string;
  assign_remarks: string;
  review_submitted_date: string;
  reviewer_decision: string;
  reviewer_comment: string;
  submission: number;
  reviewer: number;
  created_by: ID;
  reviewer_status: PROTOCOL_REVIEWER_STATUS;
  status: PROTOCOL_REVIEW_STATUS;
  technical_expertise: string[];
  average_review_time: string;
  completed_reviews: number;
  pending_reviews: number;
  is_external: string;
  payment_amount: string;
  payment_status: 'paid' | 'pending_payment';
  payment_date: string;
  can_submit_resubmission_review: boolean;
  is_reassigned: boolean;
  unassign_remarks?: string | null;
  unassigned_at?: string | null;
}

// ASSISTANT SECRETARY TYPES
export interface IAssistantSecretary extends IProtocolReviewer {
  id: ID;
  fullname: string;
  email: string;
  image: string;
  created_at: string;
  updated_at: string;
  role: string;
  is_active: boolean;
  appointment_date_start: string;
  appointment_date_end: string;
  irc: ID;
  profile: ID;
  pending_reviews: number;
  completed_reviews: number;
  last_assigned_date: string;
  average_review_time: string;
  technical_expertise: string[];
}

// PROTOCOL ACTIVITY TIMELINE TYPES
export interface IProtocolActivityTimeline {
  id: number;
  created_at: string;
  updated_at: string;
  date: string;
  summary: string;
  action: Record<string, unknown>;
  additional_info: string | null;
  protocol: number;
  created_by_role: ROLES;
  created_by: {
    fullname: string;
    image: string;
    email: string;
  };
}

// PROTOCOL COMMENT TYPES
export interface IComment {
  title: string;
  comment: string;
  date: string;
}
export interface IProtocolComment {
  tab: string;
  comments: Comment[];
}

export interface IOverallComment {
  comment_by: ROLES;
  comment_text: string;
  fullname: string;
  id: ID;
  submission: ID;
  created_at?: string;

  overall_comment: string;
}

export interface ILatestOverallComment {
  id: ID;
  submission: ID;
  comment_text: string;
  fullname: string;
  comment_by: ROLES;
  status: string;
}

export interface IProtocolHistory {
  id: number;
  pdf_path: string;
  title: string;
  created_at: string;
  updated_at: string;
  version: number;
  submission: number;
}

export interface IPostApprovalReport {
  id: string;
  title: string;
  desc: string;
  key: string;
  icon: unknown;
}
/** A contact on the public research registry (WHO TRDS items 7 and 8) */
export interface IRegistryContact {
  type: string;
  role: string;
  fullname?: string | null;
  affiliation?: {
    institution_name?: string | null;
    district?: string | null;
    designation?: string | null;
    department?: string | null;
  }[];
  email?: string | null;
  phone?: string | null;
  address?: string | null;
}

type TRegistryOutcome = { name: string; metric: string; timepoint: string };

/**
 * Public research registry record: identifying fields and the WHO Trial
 * Registration Data Set (GET /protocols/about/:id/public/)
 */
export interface IResearchRegistry {
  id: ID;
  protocol_num: string;
  registry_number: string;
  public_title: string;
  scientific_title: string;
  status: PROTOCOL_STATUS;
  approval_status?: string;
  protocol_status_label?: string;
  protocol_type?: string | null;
  is_clinical_trial?: boolean | null;
  irc?: string | null;
  registration_date?: string | null;
  secondary_ids?: { issuing_authority: string; number: string }[];
  funding?: {
    is_self_sponsored?: boolean | null;
    source_of_support?: string | null;
    primary_sponsor?: { name: string; address?: string | null } | null;
    secondary_sponsors?: { name: string; address?: string | null }[];
  };
  contacts?: {
    public: IRegistryContact[];
    scientific: IRegistryContact[];
    principal_investigators: IRegistryContact[];
  };
  countries_of_recruitment?: string[];
  health_conditions?: string[];
  intervention_details?: {
    name?: string | null;
    description?: string | null;
    control_arm_description?: string | null;
  } | null;
  study_design?: string | null;
  purpose_of_study?: string | null;
  trial_phase?: string | null;
  masking?: string | null;
  allocation_concealment?: string | null;
  sequence_generator?: string | null;
  inclusion_criteria?: {
    sex?: string | null;
    min_age?: string | number | null;
    max_age?: string | number | null;
    other_details?: string | null;
  } | null;
  exclusion_criteria?: string | null;
  sample_size?: {
    nepal_sample_size?: number | null;
    global_sample_size?: number | null;
  } | null;
  recruitment_status?: string | null;
  first_enrollment_date?: string | null;
  outcomes?: { primary: TRegistryOutcome[]; secondary: TRegistryOutcome[] };
  ethics_committee?: {
    name: string;
    email?: string | null;
    phone?: string | null;
    address?: string | null;
  } | null;
  completion_date?: string | null;
}

export interface IMeetingOutcome {
  meeting_id: ID;
  meeting_number: number | null;
  meeting_date: string;
  decision: string | null;
  decision_display: string | null;
  technical_issues: string;
  ethical_issues: string;
  informed_consent_issues: string;
  remarks: string;
}
