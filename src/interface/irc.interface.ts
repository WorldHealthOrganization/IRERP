import { UploadResponse } from '@utils/uploadFile';

interface Address {
  id: number;
  state: string;
  address_type: string;
  country: string;
  street_address: string;
  house_number: string | null;
  city: string;
  profile: number;
}

interface Education {
  id: number;
  degree: string;
  institution: string;
  program_name: string;
  completion_year: number;
  country: string;
  state: string | null;
  city: string | null;
  address: string | null;
  acronym: string | null;
  profile: number;
  highest_degree: number;
  files: UploadResponse[];
}

interface TrainingCertificate {
  id: number;
  label: string;
  profile: number;
  training_certificate: number;
  files: UploadResponse[];
}

interface Publication {
  id: number;
  title: string;
  url: string | null;
  publication_date: string | null;
  profile: number;
}

interface Language {
  id: number;
  language: string;
  proficiency: string;
  profile: number;
}

interface TechnicalExpertise {
  id: number;
  name: string;
}

interface InstitutionProfile {
  id: number;
  institution_name: string;
  institution_acronyms: string | null;
  institution_country: string;
  institution_city: string;
  institution_state: string;
  institution_street: string;
  institution_house_no: string | null;
  institution_status: string;
  working_status: string;
  department: string;
  designation: string;
  profile: number;
  institution: number;
  degree: string | null;
}

interface Profile {
  id: number;
  email: string;
  active_role: string;
  is_email_verified: boolean;
  email_verified_at: string;
  is_otp_enabled: boolean;
  is_active: boolean;
  invalid_login_attempts: number;
  is_superuser: boolean;
  date_joined: string;
  institutions: InstitutionProfile[];
  address: {
    temporary: Address;
  };
  training_certificates: TrainingCertificate[];
  educations: Education[];
  languages: Language[];
  publications: Publication[];
  my_irc: IRC;
  reasearch_ethics_training: boolean;
  nationality_country: string;
  technical_expertise: TechnicalExpertise[];
  deleted_at: string | null;
  deleted: boolean;
  alternate_email: string | null;
  image: string;
  first_name: string;
  middle_name: string;
  last_name: string;
  phone_number: string;
  gender: string;
  date_of_birth: string;
  will_external_reviewer: boolean;
  orcid: string;
  regd_no: string | null;
  is_affiliated_with_institution: boolean;
  nationality: string;
  clinical_practice_training: boolean;
  qualitative_research_training: boolean;
  quantitative_research_training: boolean;
  laboratory_practice_training: boolean;
  other_trainings: string | null;
  extra_fields: unknown[];
  file_cv: unknown[];
  file_signature: unknown[];
  government_id: UploadResponse[];
}

interface IRCResearchProfile {
  id?: string;
  irc?: string | number;
  has_engaged_in_research?: string;
  institution?: string | number | null;
  is_teaching_facility?: boolean;
  engaged_faculty_member?: number | null;
  ethics_trained_members?: number | null;
  phd_holders?: number | null;
  student_research_project?: number | null;
  non_student_research_project?: number | null;
  research_documents?: UploadResponse[] | null;
  avg_research_budget?: string;
  research_types?: number[];
  research_type_detail?: unknown[] | object[];
}
interface IRCMember {
  id: number;
  duration_remaining: string | null;
  appointment_duration: string | null;
  profile: Profile;
  designation: string;
  previous_role: unknown[];
  future_role: unknown[];
  created_at: string;
  updated_at: string;
  role: string;
  appointment_date_start: string | null;
  appointment_date_end: string | null;
  approved: boolean;
  status: string;
  is_scheduled_for_deactivation: boolean;
  is_scheduled_for_resignation: boolean;
  irc: number;
  created_by: number;
  appointment_letter: unknown[];
}

export interface IRCExpiringTenure {
  id: number;
  profile: {
    id: number;
    fullname: string;
    email: string;
  };
  role: string;
  status: string;
  appointment_date_start: string | null;
  appointment_date_end: string | null;
  duration_remaining: string | null;
  can_extend_tenure: boolean;
  irc: number;
  irc_name: string;
}

export interface IRCCanExtendTenureResponse {
  can_extend_tenure: boolean;
  memberships: IRCExpiringTenure[];
}

interface ContactPerson {
  id: number;
  deleted_at: string | null;
  deleted: boolean;
  type: string;
  honorific: string;
  first_name: string;
  middle_name: string;
  last_name: string;
  email: string;
  phone: string;
  is_currently_active: boolean;
  is_same_contact_person: boolean;
  irc: number;
  institution: number;
}

interface Institution {
  id: number;
  institute_type_name: string;
  contact_person: ContactPerson;
  deleted_at: string | null;
  deleted: boolean;
  name: string;
  acronyms: string | null;
  country: string;
  state: string;
  city: string;
  street: string;
  house_no: string | null;
  status: string;
  website: string;
  primary_email: string;
  primary_phone: string;
  institute_nature: string;
  institute_type: number;
  created_by: number | null;
}

interface IRCCommon {
  id: number;
  deleted_at: string | null;
  deleted: boolean;
  name: string;
  /** The IRC's district, shown as "IRC Name, District" (formatIrcName) */
  district?: string | null;
  is_new_irc: boolean;
  already_have_irc: boolean;
  irc_count: number | null;
  is_irc_located_outside_institute: boolean;
  estd_year: number | null;
  approved_by_relevant_authority: boolean;
  is_accredited: boolean;
  submission_note: string | null;
  is_draft: boolean;
  registration_fee: number | null;
  irc_status: string;
  created_at: string;
  updated_at: string;
  extra_fields: unknown[];
  irc_regd_date: string | null;
  juridiction_scope: 'department' | 'institution';
  juridiction_department_name: string | null;
  juridiction_department_url: string | null;
  scope_non_intervention?: boolean;
  scope_intervention?: boolean;
  room_no: string;
  stage: string;
  request_type: string;
  expedited: boolean;
  submission_date: string;
  marked_for_physical_visit: boolean;
  completed_physical_visit: boolean;
  registration_date: string | null;
  irc_number: string | null;
  scheduled_for_deactivation: boolean;
  scheduled_for_deletion: boolean;
  is_compliant: boolean;
  approved_date: string | null;
  rejected_date: string | null;
  deactivated_date: string | null;
  irc_type: string | null;
  created_by: number;
  created_by_fullname?: string;
  profile_id?: ID;
  under_renewal: boolean;
  // for research profile
  irc?: string | number;
  has_engaged_in_research?: string;
  institution?: Institution;
  is_teaching_facility?: boolean;
  engaged_faculty_member?: number | null;
  ethics_trained_members?: number | null;
  phd_holders?: number | null;
  student_research_project?: number | null;
  non_student_research_project?: number | null;
  avg_research_budget?: string;
  research_types?: number[];
  research_type_detail?: unknown[] | object[];
  committee_name: string | null;
  irc_logo?: UploadResponse[];
  decision_letter_template?: string;
}

interface IRCAccreditation {
  accrediting_agency: ID;
  accrediting_agency_name: string;
  id: ID;
  irc: ID;
  irc_name: string;
  year: string | number;
}

interface SupportingDocuments {
  id: ID;
  submission_notes: string;
  irc: ID;
  commitment_letter: UploadResponse[];
  office_photos: UploadResponse[];
  meeting_room_photos: UploadResponse[];
  storage_facility_photos: UploadResponse[];
  payment_proof: UploadResponse[];
  paid_amount: number;
  currency: string;
}

export interface IRC extends IRCCommon {
  irc_name: string;
  role: string;
  status: string;
  id: number;
  authority_letter: UploadResponse[];
  irc_registration_document: UploadResponse[];
  profile: Profile;
  institution?: Institution;
  address?: Address;
  director?: ContactPerson;
  contact_person?: ContactPerson;
  accreditation: IRCAccreditation[];
  irc_member: IRCMember[];
  institute_organogram: UploadResponse[];
  supporting_document: SupportingDocuments;
  renewal_commitment_letter: UploadResponse[];
  renewal_payment_proof: UploadResponse[];
  research_info: IRCResearchProfile[];
  deactivated_date: string | null;
  committee: ID;
  free_for_student_protocol?: boolean;
  free_for_non_student_protocol?: boolean;
}

/**
 *
 * ====================== IRC RENEWALS ============================
 *
 */

export interface IRCRenewal {
  id: ID;
  irc: string;
  renewal_date: string;
  renewal_fee: string;
  currency: string;
  status: string;
  reject_reason: string;
  requested_by: string;
  renewal_details: string;
  approved_date: string;
  approved_by: string;
  approved_remarks: string;
  commitment_letter: UploadResponse[];
  payment_proof: UploadResponse[];
  renewal_document: UploadResponse[];
}
