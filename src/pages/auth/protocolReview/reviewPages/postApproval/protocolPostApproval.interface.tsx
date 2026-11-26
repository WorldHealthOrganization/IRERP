import {
  POST_APPROVAL_REPORT_TYPES,
  POST_APPROVAL_SAE_REPORT_TYPES,
} from '@/constants/protocols';
import {
  SAECause,
  SAEOutcome,
  Seriousness,
} from '@/validations/protocol/postApproval.validation';
import { UploadResponse } from '@utils/uploadFile';

export interface PostApprovalReviewer {
  id: ID;
  created_at: string;
  updated_at: string;
  status: 'assigned' | 'reviewing' | 'completed' | 'cancelled';
  feedback: string;
  review_submitted_date: string;
  actionable_report: ID;
  reviewer: {
    id: ID;
    fullname: string;
    image: string;
    is_external: boolean;
  };
}

export interface PostApprovalCommunication {
  id: ID;
  sender: {
    id: ID;
    fullname: string;
    image: string;
  };
  receiver: {
    id: ID;
    fullname: string;
    image: string;
  };
  created_at: string;
  updated_at: string;
  message: string;
  actionable_report: ID;
}

export interface PostApprovalCommunicationForm extends Partial<
  Omit<PostApprovalCommunication, 'message'>
> {
  message: string;
  actionable_report: ID;
}

export interface PostApprovalReport {
  id: ID;
  created_at: string;
  updated_at: string;
  created_by_name: string;
  action_title: string;
  completed_at: string;
  action_details: string;
  action_taken: string;
  meeting_date: string;
  location: string;
  report_type: POST_APPROVAL_REPORT_TYPES;
  decision_letter: string;
  status: 'draft' | 'requested' | 'completed' | 'denied' | 'cancelled';
  sae_report_type: POST_APPROVAL_SAE_REPORT_TYPES;
  date_of_initial_report: string;
  date_of_onset_of_sae: string;
  protocol: ID;
  related_files: UploadResponse[];
  guests: Guest[];
  additional_notes?: string;
  progress_reports: IProgressReportField[];
  decision_letter_path: string;
  meeting_decision: string;
  visit_document: UploadResponse[];
}

export interface PostApprovalActiveReview {
  id: ID;
  actionable_report: PostApprovalReport;
  status: string;
  feedback: string;
  review_submitted_date: string;
  reviewer: ID;
}

export interface IProgressReportField {
  id: ID;
  key: string;
  label: string;
  placeholder?: string;
  sub_label?: string;
  display_order: number;
  is_active: boolean;
  protected: boolean;

  question: string;
  type: string;
  is_applicable: 'yes' | 'no';
  description: string;
}

export interface SAEParticipant {
  id: ID;
  created_at: string;
  updated_at: string;
  identification: string;
  age: string;
  sex: string;
  study_site: string;
  seriousness: Seriousness;
  other_seriousness: string;
  cause_of_death: string;
  sae_cause: SAECause;
  other_sae_cause: string;
  treatment_taken: string;
  outcome: SAEOutcome;
  patient_status: string;
  actionable_report: ID;
}
export interface Guest {
  id: ID;
  name: string;
  email: string;
  image: string;
  created_at: string;
  updated_at: string;
  is_present: boolean;
  // null for external guests
  profile: ID | null;
}
