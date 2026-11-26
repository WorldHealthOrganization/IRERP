import { PROTOCOL_STAGES, PROTOCOL_STATUS } from '@/constants/protocols';
import { IRC } from '@/interface/irc.interface';
import { meetingFormSchema } from '@/validations/meeting.validation';
import { UploadResponse } from '@utils/uploadFile';
import z from 'zod';

export type MeetingFormValues = z.infer<typeof meetingFormSchema>;

export interface MeetingGuests {
  id: number;
  created_at: string;
  updated_at: string;
  email: string;
  event: number;
  image: string;
  is_external: boolean;
  is_present: boolean;
  name: string;
  participant_role: string;
  has_participant_confirmed: boolean;
  participation_confirmed_at: string | null;
  phone: string | null;
  profile: number | null;
  remarks: string | null;
  title: string | null;
  coi_protocols?: string[];
}

export type TMeetingDecision =
  | 'approved'
  | 'minor_revision'
  | 'major_revision'
  | 'clarification'
  | 'deferred'
  | 'not_approved'
  | 'no_further_action';

export const MEETING_DECISION_OPTIONS: {
  value: TMeetingDecision;
  label: string;
}[] = [
  { value: 'approved', label: 'Approved' },
  { value: 'minor_revision', label: 'Minor revision' },
  { value: 'major_revision', label: 'Major revision' },
  { value: 'clarification', label: 'Clarification required' },
  { value: 'deferred', label: 'Deferred' },
  { value: 'not_approved', label: 'Not approved' },
  { value: 'no_further_action', label: 'No further actions required' },
];

interface MeetingProtocol {
  id: ID;
  created_at: string;
  updated_at: string;
  created_by: number;
  event: number;
  irc: number;
  full_board_reason: number | null;
  // Discussion / remarks
  meeting_decision: string | null;
  // The board's decision and the issues raised, as the minutes list them
  decision?: TMeetingDecision | null;
  technical_issues?: string | null;
  ethical_issues?: string | null;
  informed_consent_issues?: string | null;
  protocol: ProtocolDetail;
  protocol_id: ID;
  // Why the secretary marked the protocol for the meeting
  reason?: string | null;
  category?: 'new_protocol' | 'previously_approved';
}

export interface IExpeditedApprovedProtocol {
  id: ID;
  protocol_num: string;
  public_title: string;
  status: PROTOCOL_STATUS;
  pi_name: string | null;
  pi_names?: string[];
  risk_level?: string | null;
  approved_on: string | null;
}

export interface IMeetingCandidate {
  id: ID;
  meeting_protocol_id: ID;
  protocol_num: string;
  public_title: string;
  status: PROTOCOL_STATUS;
  review_type: string | null;
  category: 'new_protocol' | 'previously_approved';
  reason: string | null;
  marked_by: string | null;
  marked_on: string;
  is_scheduled: boolean;
}

export interface IMeetingCandidates {
  // One group per reason selected by the secretary, then previously approved protocols
  groups: {
    category: string;
    label: string;
    protocols: IMeetingCandidate[];
  }[];
  expedited_approved: {
    since: string | null;
    protocols: IExpeditedApprovedProtocol[];
  };
}

export interface ProtocolDetail {
  id: number;
  protocol_num: string;
  created_by: string;
  currency: string;
  irc_name: string;
  is_student_research: boolean;
  public_title: string;
  risk_level: string;
  routing_reason: string;
  stage: PROTOCOL_STAGES;
  status: PROTOCOL_STATUS;
  study_design: string;
  study_type: string;
  submission_date: string;
  total_budget: string;
  updated_at: string;
}
export interface MeetingDetailsResponse {
  agenda: string | null;
  agenda_file: string | null;
  created_at: string;
  created_by: {
    fullname: string;
  };
  status: 'scheduled' | 'completed' | 'cancelled' | 'draft';
  event_type: string;
  guests: MeetingGuests[];
  id: number;
  irc: IRC;
  location: string;
  location_link: string;
  protocol_num: string;
  title: string;
  meeting_date: string;
  meeting_time: string;
  meeting_number: string;
  minute_file: string | null;
  protocols: MeetingProtocol[];
  // Approved by expedited review since the previous meeting; for information only
  expedited_approved_protocols?: IExpeditedApprovedProtocol[];
  minute: string;
  visit_document: UploadResponse[];
  updated_at: string;
  // Two-step scheduling / completion
  agenda_saved_at?: string | null;
  minute_saved_at?: string | null;
  outcome_saved_at?: string | null;
  has_unconfirmed_changes?: boolean;
  // Edits to a scheduled meeting not confirmed yet; the meeting keeps its details until then
  pending_changes?: IMeetingPendingChanges | null;
  // Readable lines for the unconfirmed changes (e.g. "Protocol X added")
  pending_summary?: string[];
}

export interface IMeetingPendingChanges {
  fields?: Partial<
    Pick<
      MeetingDetailsResponse,
      | 'title'
      | 'meeting_date'
      | 'meeting_time'
      | 'event_type'
      | 'location'
      | 'location_link'
    >
  >;
  protocol_ids?: ID[];
  guests?: { name: string; email: string; phone: string; profile: ID | null }[];
  agenda_saved_at?: string;
  saved_at?: string;
}

// GET agenda-draft/ or minutes-draft/: the saved document, else the one from the template
export interface IMeetingDocumentDraft {
  html: string;
  saved: boolean;
  saved_at: string | null;
  template_html: string;
}

export interface MeetingProtocolFeedback {
  protocols: {
    protocol: number;
    meeting_decision: string | null;
    decision?: TMeetingDecision | null;
    technical_issues?: string | null;
    ethical_issues?: string | null;
    informed_consent_issues?: string | null;
  }[];
  minute?: string;
  visit_document: UploadResponse[];
}
