export type TConversationKind =
  'protocol' | 'protocol_fee' | 'reviewer_payment';
export type TMessageType = 'text' | 'system' | 'request' | 'response';
export type TRequestStatus =
  '' | 'open' | 'fulfilled' | 'confirmed' | 'disputed' | 'cancelled';
export type TReceiptStatus = 'requested' | 'confirmed' | 'disputed';

/** Someone in a thread, shown by role only (never by name) */
export interface IConversationMember {
  id: ID | null;
  label: string;
  side?: string;
  implicit: boolean;
}

/** `conversations/` list / detail row */
export interface IConversation {
  id: ID;
  kind: TConversationKind;
  subject: string;
  protocol: ID | null;
  protocol_num: string | null;
  protocol_title: string | null;
  protocol_status: string | null;
  irc: ID;
  irc_name: string;
  reviewer: ID | null;
  /** Only for account users / secretaries on reviewer payment threads */
  reviewer_name: string | null;
  include_research_team: boolean;
  last_message_at: string | null;
  last_message: {
    sender_label: string;
    snippet: string;
    message_type: TMessageType;
    created_at: string;
  } | null;
  unread_count: number;
  members: IConversationMember[];
  my_role: string | null;
  can_write: boolean;
  /** Member secretary: can add / remove people */
  can_manage: boolean;
  /** Member secretary: recipient keys already in the conversation */
  present_recipients?: string[];
  created_at: string;
}

export interface IMessageAttachment {
  id: ID;
  title: string;
  name: string;
}

export interface IMessage {
  id: ID;
  sender_label: string;
  sender_side: string;
  is_mine: boolean;
  body: string;
  message_type: TMessageType;
  request_kind: '' | 'bank_details' | 'payment_receipt';
  request_status: TRequestStatus;
  payout: ID | null;
  status_at_send: string;
  status_at_send_display: string;
  stage_at_send: string;
  stage_at_send_display: string;
  attachments: IMessageAttachment[];
  /** The reviewer can confirm / report this payment request */
  can_respond: boolean;
  created_at: string;
}

export interface IRecipientOption {
  key: string;
  group: 'research_team' | 'reviewer' | 'irc';
  label: string;
  /** Only given to the Secretariat, who assign the reviewers */
  name?: string | null;
}

/** `conversations/protocol-mailbox/?protocol=` */
export interface IProtocolMailbox {
  protocol: {
    id: ID;
    protocol_num: string | null;
    scientific_title: string | null;
    status: string;
    status_display: string;
    stage: string;
    stage_display: string;
    submission_date: string | null;
    irc_name: string | null;
  };
  my_role: string | null;
  my_side: string | null;
  is_lead: boolean;
  writable: boolean;
  can_start: boolean;
  recipient_options: IRecipientOption[];
  /** Pre-filled "To" (recipient keys) */
  default_recipients: string[];
  fee_thread: ID | null;
}

export interface IUnreadSummary {
  total: number;
  by_kind: Record<TConversationKind, number>;
  protocols: Record<string, number>;
}
