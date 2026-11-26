import {
  PAYMENT_STATUS,
  RESEARCH_TEAM_CONTACT_CHOICES,
  RESEARCH_TEAM_MEMBER_ROLE,
} from '@/constants/protocols';
import type { IRC, IRCRenewal } from '@/interface/irc.interface';
import { IGrandProtocolFormFields } from '@/interface/protocol.interface';
import { TSetNewPassword } from '@/validations/auth.validation';
import { TField, TFollowUps } from '@/validations/followup.validation';
import type {
  InstitutionalProfile,
  IrcDetailsType,
  IrcDocument,
  IRCMember,
  IrcOrganogram,
  ircResearch,
} from '@/validations/irc.validation';
import {
  BankDetails,
  EducationAndExpertise,
  PersonalInformation,
  ProfessionalInformation,
  TUser,
} from '@/validations/user.validation';
import { ZodError } from 'zod';

type UserFormState = {
  loading: boolean;
  personalInformation: PersonalInformation;
  professionalInformation: ProfessionalInformation;
  educationAndExpertise: EducationAndExpertise;
  bankDetails: BankDetails;
  changePassword: TSetNewPassword;
};

export const intialUserFormState: UserFormState = {
  loading: true,
  personalInformation: {
    date_of_birth: null,
    phone_number: '',
    nationality: '',
    // Empty until the user picks one
    gender: '' as UserFormState['personalInformation']['gender'],
    temporary_address: {
      address_type: 'temporary',
      country: '',
      state: '',
      city: '',
    },
    permanent_address: {
      address_type: 'permanent',
      country: '',
      state: '',
      city: '',
    },
    is_different_address: false,
  },
  professionalInformation: {
    is_affiliated_with_institution: 'no',
    institutions: [],
  },
  educationAndExpertise: {
    educational_institutions: [],
    trainings: [],
    languages: [],
    publications: '',
    will_external_reviewer: false,
    technical_expertise: [],
    technical_expertise_other: '',
  },
  bankDetails: {
    add_bank_details: false,
    account_holder_name: '',
    bank_name: '',
    branch_name: '',
    account_number: '',
    account_type: '',
    pan_number: '',
  },
  changePassword: {
    newPassword: '',
    confirmPassword: '',
  },
};

type UserState = {
  profile: TUser | null;
};

export const initialUserState: UserState = {
  profile: null,
};

export type IRCState = {
  loading: boolean;
  myIrcs: IRCMember<IRC>[];
  myIrc: IRC | null;
  pendingApprovalIrc: IRC | null;
  draftIrcData: IRC | null;
  myActiveIrc: IRC | null;
};

export const initialIrcState: IRCState = {
  loading: true,
  myIrcs: [],
  myIrc: null,
  pendingApprovalIrc: null,
  draftIrcData: null,
  myActiveIrc: null,
};

export type IRCFormState = {
  isLoading: boolean;
  ircProfileForm: InstitutionalProfile;
  ircDetailsForm: IrcDetailsType;
  ircOrganogram: IrcOrganogram;
  ircSupportingDocumentsForm: IrcDocument;
  ircResearchProfileForm: ircResearch;
};

export const initialIrcFormState: IRCFormState = {
  isLoading: true,
  ircProfileForm: {
    irc_id: '',
    is_new_irc: false,
    authority_letter: { title: '', id: '', file: '' },
    irc_registration_document: { title: '', id: '', file: '' },
    institution: '',
    institute_nature: 'public',
    institute_type: '',
    website: '',
  },
  ircDetailsForm: {
    juridiction_scope: 'department',
    juridiction_department_name: '',
    juridiction_department_url: '',
    name: '',
    is_name_unique: true,
    estd_year: '',
    committee: '',
    is_accredited: false,
    accrediations: [
      {
        accrediting_agency: '',
        year: '',
      },
    ],
    director: {
      institution: '',
      first_name: '',
      middle_name: '',
      last_name: '',
      honorific: '',
      email: '',
      phone: '',
      is_same_contact_person: false,
    },
    // @ts-expect-error type issue fix later
    contact_person: {
      institution: '',
      first_name: '',
      middle_name: '',
      last_name: '',
      honorific: '',
      email: '',
      phone: '',
      is_same_contact_person: false,
    },
    is_primary_contact_same_with_hod: true,
    is_irc_located_outside_institute: true,
    country: '',
    city: '',
    state: '',
    street_address: '',
    room_no: '',
  },
  ircResearchProfileForm: {
    irc: '',
    has_engaged_in_research: undefined,
    institution: undefined,
    is_teaching_facility: false,
    engaged_faculty_member: null,
    ethics_trained_members: null,
    phd_holders: null,
    student_research_project: null,
    non_student_research_project: null,
    research_documents: { title: '', id: '', file: '' },
    scope_non_intervention: false,
    scope_intervention: false,
    avg_research_budget: '',
    research_types: [],
    research_type_detail: [],
  },
  ircOrganogram: {
    institute_organogram: {
      id: '',
      file: '',
      title: '',
    },
  },
  ircSupportingDocumentsForm: {
    irc: '',
    current_form_type: undefined,
    commitment_letter: { title: '', id: '', file: '' },
    office_photos: [],
    meeting_room_photos: [],
    storage_facility_photos: [],
    paid_amount: undefined,
    currency: '',
    submission_notes: '',
    payment_proof: [],
    renewal: {
      commitment_letter: { title: '', id: '', file: '' },
      payment_proof: { title: '', id: '', file: '' },
    },
  },
};

type RenewalState = {
  loading: boolean;
  renewals: IRCRenewal[];
  currentRenewal: IRCRenewal | null;
};

export const initialRenewalState: RenewalState = {
  loading: true,
  renewals: [],
  currentRenewal: null,
};

export type initialFollowUpState = {
  isLoading: boolean;
  followUps: (TFollowUps & {
    errors: { [key: string]: ZodError | null | undefined };
  })[];
  pendingFields: (TField & { error: ZodError | null | undefined })[];
  fixedFields: TField[];
  alreadyFixedFields: TField[];
};

export const initialFollowUpState: initialFollowUpState = {
  isLoading: true,
  followUps: [],
  pendingFields: [],
  fixedFields: [],
  alreadyFixedFields: [],
};

export type ProtocolState = {
  meta: {
    isFormLoading: boolean;
    isViewLoading: boolean;
    [key: string]: unknown;
  };
  form: IGrandProtocolFormFields;
};

export const initialProtocolState: ProtocolState = {
  meta: {
    isFormLoading: true,
    isViewLoading: true,
  },

  form: {
    //about
    about: {
      scientific_title: {
        value: '',
        isEditableField: true,
      },
      public_title: {
        value: '',
      },
      proposal_summary: {
        value: '',
      },
      introduction: { value: '' },
      objectives: { value: '' },
      main_introduction: { value: '' },
      introduction_background: { value: '' },
      introduction_objective: { value: '' },
      methods: { value: '' },
      expected_outcomes: { value: '' },
      procedure_coding: {
        value: [],
      },
      procedure_coding_not_applicable: {
        value: false,
      },
      research_domain: {
        value: [],
      },
      research_area: {
        value: [],
      },
      health_conditions: {
        value: [],
      },
      health_conditions_not_applicable: {
        value: false,
      },
      secondary_id_number_not_applicable: {
        value: false,
      },
      keywords: {
        value: [],
      },
      secondary_ids: {
        value: {
          issuing_authority: { value: '' },
          identifier_number: { value: '' },
        },
      },
    },

    //research_team
    research_team: {
      id: { value: undefined },
      resume_url: { value: '' },
      protocol: { value: null },
      role: { value: null },
      role_other: { value: undefined },
      is_student_research: { value: 'true' },
      student_institution: { value: '' },
      student_institution_country: { value: null },
      academic_degree: { value: '' },
      academic_degree_other: { value: '' },
      [RESEARCH_TEAM_MEMBER_ROLE.SUPERVISORS]: { value: [] },
      [RESEARCH_TEAM_MEMBER_ROLE.PRINCIPAL_INVESTIGATOR]: { value: [] },
      [RESEARCH_TEAM_MEMBER_ROLE.CO_PRINCIPAL_INVESTIGATOR]: { value: [] },
      [RESEARCH_TEAM_MEMBER_ROLE.CO_INVESTIGATOR]: { value: [] },
      // Placeholders until the protocol loads
      team_public_contact_person: {
        value: [] as unknown as RESEARCH_TEAM_CONTACT_CHOICES,
      },
      [RESEARCH_TEAM_MEMBER_ROLE.PUBLIC_CONTACT_PERSON]: { value: [] },
      team_scientific_contact_person: {
        value: [] as unknown as RESEARCH_TEAM_CONTACT_CHOICES,
      },
      [RESEARCH_TEAM_MEMBER_ROLE.SCIENTIFIC_CONTACT_PERSON]: { value: [] },
      contact_consent: { value: false },
      platform_nationality: { value: '' },
      student_research: { value: '' },
    },
    //methodology
    methodology: {
      protocol: { value: null },
      randomization_details: { value: '' },
      secondary_outcome: { value: '' },
      sample_size: { value: '' },
      inclusion_criteria: { value: '' },
      secondary_outcome_not_applicable: { value: false },
      is_clinical_trial: { value: 'no' },
      has_data_monitoring: { value: 'no' },
      study_type: { value: 'observational' },
      study_design_group: { value: null },
      study_design: { value: null },
      study_design_other: { value: null },
      data_management: { value: '' },
      data_monitoring: { value: '' },
      data_monitoring_description: { value: '' },
      sample_size_justification: { value: '' },
      data_collection: { value: '' },
      data_analysis: { value: '' },
      limitation_and_bias: { value: '' },
      purpose_of_study: { value: [] },
      intervention_name: { value: '' },
      intervention_description: { value: '' },
      intervention_control_arm_desc: { value: '' },
      study_design_description: { value: '' },
      purpose_of_study_other: { value: '' },
      masking: { value: null },
      trial_phase: { value: null },
      allocation_concealment: { value: null },
      add_questionnaire: { value: [] },
      data_monitoring_file: { value: [] },
      sample_size_file: { value: [] },
      sample_size_not_applicable: { value: false },
      add_questionnaire_not_applicable: { value: false },
      data_monitoring_not_applicable: { value: false },
      allocation_concealment_other: { value: null },
      sequence_generator: { value: null },
      sequence_generator_other: { value: null },
      inclusive_demographics: { value: '' },
      inclusion_min_age: { value: 30 },
      inclusion_max_age: { value: 30 },
      inclusion_sex: { value: 'male' },
      exclusive_demographics: { value: '' },
      exclusion_min_age: { value: 20 },
      exclusion_max_age: { value: 30 },
      exclusion_sex: { value: 'male' },
      sample_size_local: { value: 100 },
      sample_size_global: { value: 400 },
      intervention_detail: {
        value: null,
      },
      data_description_document: { value: null },

      primary_outcome: {
        value: {
          type: { value: 'primary' },
          name: { value: '' },
          metric: { value: '' },
          time_frame: { value: '' },
        },
      },
      secondary_outcomes: {
        value: [
          {
            type: { value: 'secondary' },
            name: { value: '' },
            metric: { value: '' },
            time_frame: { value: '' },
          },
        ],
      },
      purpose_of_study_value: { value: '' },
      dda_approved_file: { value: [] },
      dda_not_applicable: { value: false },
      dda_reason: { value: '' },
    },
    //ethics
    ethics: {
      id: { value: '' },
      protocol: { value: '' },
      has_human_subjects: { value: 'no' },
      risk_and_benefits: { value: '' },
      consent_description: { value: '' },
      study_procedures: { value: '' },
      payment_and_compensation: { value: '' },
      consent_document: { value: [] },
      compensation_plan: { value: [] },
      has_informed_consent: { value: '' },
      informed_consent: { value: '' },
      participant_involved: { value: [] },
      has_safeguard: { value: 'no' },
      medical_treatment_until_causality: { value: '' },
      aefi_compensation: { value: 'no' },
      has_conflict_of_interest: { value: 'no' },
      vulnerable_group: { value: [] },
      vulnerable_populations: { value: '' },
      safeguard: { value: '' },
      participant_category: { value: [] },
      communication_of_changes: { value: '' },
      confidentiality_of_data: { value: '' },
      reimbursement_incentive: { value: '' },
      reimbursement_inducement: { value: '' },
      reimbursement_expenditure: { value: '' },
      other_language: { value: '' },
      other_consent_obtainer: { value: '' },
      other_consent_obtainer_other: { value: '' },
      other_participant_category: { value: '' },
      other_participant_cost_bearer: { value: '' },
      use_of_new_medical_treatment: { value: '' },
      collection_bio_samples: { value: 'no' },
      is_shipped_outside: { value: 'no' },
      shipping_reason: { value: '' },
      use_of_ionizing_radiation: { value: 'no' },
      involvement_of_pain: { value: 'no' },
      collection_of_sensitive_data: { value: 'no' },
      use_of_assisted_reproductive_tech: { value: 'no' },
      genetic_genomic_research: { value: 'no' },
      stem_cell_research: { value: 'no' },
      biosafety_risk: { value: 'no' },
      consent_obtainers__value: { value: [] },
      ancillary_care: { value: 'no' },
      risk_applies_to__value: { value: [] },
      participant_category__value: { value: [] },
      participant_risk_level: { value: null },
      risk_applies_to: { value: [] },
      participant_risk_level__value: { value: '' },
      anticipated_benefits: { value: [] },
      participant_cost_bearer: { value: [] },
      costs_bearer_specify: { value: '' },
      free_treatment: { value: '' },

      sae_compensation_normal: { value: '' },
      sae_compensation_serious: { value: '' },

      medical_treatment_established: { value: 'no' },

      type_of_consents: { value: [] },
      type_of_consents__value: { value: [] },
      language_of_consent__value: { value: [] },
      consent_obtainers: { value: [] },
      consent_obtainer_specify: { value: '' },

      language_of_consent: { value: [] },
      additional_language: { value: '' },
      consent_document_in_local_language: { value: [] },
      conflict_of_interest_description: { value: '' },
      compensation_plan_description: { value: '' },
      compensation_plan_not_applicable__value: { value: '' },
      compensation_plan_not_applicable: { value: false },
    },
    //implementation_plan
    implementation_plan: {
      protocol: { value: '' },
      id: { value: '' },
      countries_of_recruitment_section: { value: '' },
      timeline: { value: '' },
      enrollment_start_date: { value: '' },
      enrollment_completion_date: { value: '' },
      study_completion_date: { value: '' },
      recruitment_status: { value: '' },
      recruitment_status_other: { value: '' },
      recruitment_status_display: { value: '' },
      // 2. Countries of Recruitment
      is_multi_country_research: { value: 'yes' },
      research_countries: { value: [] },
      countries_name: { value: [] },

      // 3. Research Site Details
      nationwide_site: { value: '' },
      nationwide_site_display: { value: '' },
      research_implementation_place: { value: '' },
      research_implementation_type: { value: '' },
      provinces: { value: [] },
      provinces_name: { value: [] },
      is_multisite: { value: 'yes' },
      site_institutions: {
        value: [],
      },

      // 4. Key Implementing Institutions
      implementing_institutions: { value: '' },
    },
    // sponsor and budget
    sponsorship_budget: {
      protocol: { value: '' },
      id: { value: '' },
      is_self_sponsored: { value: 'yes' },
      source_of_funding: { value: '' },
      total_budget: { value: 0 },
      total_budget_currency: { value: '' },
      self_funding_local_budget_currency: { value: '' },
      is_secondary_sponsor: { value: false },
      primary_sponsor: { value: '' },
      secondary_sponsor: { value: '' },
      sponsors: {
        value: [
          {
            sponsor: { value: '' },
            type: { value: 'primary' },
            name: { value: '' },
            country: { value: '' },
            state: { value: '' },
            district: { value: '' },
            estimated_budget: { value: 0 },
            estimated_budget_currency: { value: '' },
            local_budget: { value: 0 },
            local_budget_currency: { value: '' },
            primary_sponsor_file: { value: [] },
            not_applicable_reason: { value: '' },
            sponsor_file_not_applicable: { value: false },
            sponser_file_not_applicable__value: { value: '' },
          },
        ],
      },
      budget_breakdown: {
        value: '',
      },
    },
    //supporting_documents
    supporting_documents: {
      protocol: { value: '' },
      main_protocol: {
        value: [],
      },
      other_protocols: {
        value: [],
      },
      additional_documents: {
        value: [],
      },
      supporting_documents: {
        value: '',
      },
      documents: {
        value: [],
      },
      checklists: {
        value: [],
      },
    },
    //payment
    payment: {
      protocol: {
        value: '',
      },
      id: {
        value: '',
      },
      payment: {
        value: '',
      },
      submission_fee: {
        value: 0,
      },

      payment_method: {
        value: '',
      },
      payment_status: {
        // Empty until the protocol loads
        value: '' as PAYMENT_STATUS,
      },
      role: {
        value: '',
      },
      email: {
        value: '',
      },
      updated_by: { value: '' },

      remarks: {
        value: '',
      },
      payment_proof: {
        value: [],
      },
      currency: {
        value: '',
      },
      transaction_amount: {
        value: 0,
      },
      transaction_date: {
        value: '',
      },

      protocol_submission_fee_remarks: {
        value: '',
      },
      protocol_submission_fee: {
        value: 0,
      },
      deposited_by: {
        value: '',
      },
    },
    // routing
    routing: {
      protocol: { value: '' },
      assigned_irc: { value: '' },
      confirm_ethical_compliance: { value: false },
      submission_note: { value: '' },
      irc_name: { value: '' },
      site_ircs: { value: [] },
      routing_reason: { value: '' },
    },
  },
};
