import { IConversation, IMessage } from '@/interface/conversation.interface';
import generateUrl from '@/layouts/auth/utils/generateUrl';
import ConversationPanel from '@/pages/auth/conversations/components/ConversationPanel';
import { recipientSelectData } from '@/pages/auth/conversations/components/recipientSelectData';
import PaymentMessageDrawer from '@/pages/auth/conversations/PaymentMessageDrawer';
import ProtocolMessageDrawer from '@/pages/auth/conversations/ProtocolMessageDrawer';
import payoutColumns from '@/pages/auth/reviewerPayments/components/payoutColumns';
import { TestProvider } from '@/tests/component/TestProvider';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { vi } from 'vitest';

const thread: IConversation = {
  id: 5,
  kind: 'protocol',
  subject: 'Consent form question',
  protocol: 11,
  protocol_num: 'P-0011',
  protocol_title: 'Study',
  protocol_status: 'under_review',
  irc: 7,
  irc_name: 'IRC Alpha',
  reviewer: null,
  reviewer_name: null,
  include_research_team: true,
  last_message_at: '2026-10-05T10:00:00Z',
  last_message: {
    sender_label: 'Secretary',
    snippet: 'Please update the consent form',
    message_type: 'text',
    created_at: '2026-10-05T10:00:00Z',
  },
  unread_count: 1,
  members: [
    { id: null, label: 'Secretary', implicit: true },
    { id: null, label: 'Assistant Secretary', implicit: true },
    { id: null, label: 'Research team', implicit: true },
  ],
  my_role: 'Principal Investigator',
  can_write: true,
  can_manage: false,
  created_at: '2026-10-05T10:00:00Z',
};

const message = (overrides: Partial<IMessage>): IMessage => ({
  id: 1,
  sender_label: 'Secretary',
  sender_side: 'irc',
  is_mine: false,
  body: '<p>Please update the consent form</p>',
  message_type: 'text',
  request_kind: '',
  request_status: '',
  payout: null,
  status_at_send: 'under_review',
  status_at_send_display: 'Under Review',
  stage_at_send: 'initial_submission',
  stage_at_send_display: 'Initial Submission',
  attachments: [],
  can_respond: false,
  created_at: '2026-10-05T10:00:00Z',
  ...overrides,
});

// Stable objects: a new object per render would loop effects that depend on data
const state = vi.hoisted(() => ({
  conversation: { data: undefined as unknown, isLoading: false },
  messages: { data: { results: [] as unknown[] }, isLoading: false },
  mailbox: { data: undefined as unknown, isLoading: false },
  list: { data: { results: [] as unknown[] }, isLoading: false },
  mutation: { mutate: vi.fn(), isPending: false },
  payment: { data: undefined as unknown, isLoading: false, isError: false },
}));

vi.mock('@pages/auth/conversations/hooks/useConversations', () => ({
  useConversation: () => state.conversation,
  useMessages: () => state.messages,
  useProtocolMailbox: () => state.mailbox,
  useConversationList: () => state.list,
  useFeeThread: () => ({ data: undefined, isLoading: false }),
  usePaymentThread: () => state.payment,
  useRequestBankDetails: () => state.mutation,
  useUnreadSummary: () => ({ data: { total: 2, protocols: { '11': 2 } } }),
  usePostMessage: () => state.mutation,
  useAddParticipants: () => state.mutation,
  useRemoveParticipant: () => state.mutation,
  useStartThread: () => state.mutation,
  useRespondReceipt: () => state.mutation,
  markConversationRead: vi.fn(),
  attachmentUrl: (c: ID, a: ID) => `/conversations/${c}/attachments/${a}/`,
}));

vi.mock('@pages/auth/protocolReview/hooks/useProtocolReviewUtils', () => ({
  default: () => ({ isProtocolFeeRequired: false }),
}));

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  Element.prototype.scrollTo = () => {};
});

function renderAt(path: string, element: React.ReactNode) {
  return render(
    <TestProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/auth/protocol/:type/:id/:step" element={element} />
          <Route path="*" element={element} />
        </Routes>
      </MemoryRouter>
    </TestProvider>,
  );
}

describe('ConversationPanel', () => {
  beforeEach(() => {
    state.conversation.data = thread;
    state.messages.data = {
      results: [
        message({}),
        message({
          id: 2,
          is_mine: true,
          sender_label: 'Principal Investigator',
          body: '<p>Done</p>',
          status_at_send: 'approved',
          status_at_send_display: 'Approved',
        }),
        message({
          id: 3,
          message_type: 'system',
          body: 'Reviewer 1 added to the conversation.',
        }),
      ],
    };
  });

  it('shows senders by role and "You" for my messages, never names', () => {
    renderAt('/auth/messages', <ConversationPanel conversationId={5} />);
    expect(screen.getByText('Consent form question')).toBeInTheDocument();
    expect(screen.getByTestId('message-1')).toHaveTextContent('Secretary');
    expect(screen.getByTestId('message-2')).toHaveTextContent('You');
    // Status shown only where it changed between messages
    expect(screen.getByText('Protocol is now Approved')).toBeInTheDocument();
    expect(screen.getByTestId('conversation-members')).toHaveTextContent(
      'With: Secretary, Assistant Secretary, Research team',
    );
    expect(screen.getByTestId('message-3')).toHaveTextContent(
      'Reviewer 1 added to the conversation.',
    );
    expect(screen.getByTestId('message-composer')).toBeInTheDocument();
    expect(screen.getByTestId('conversation-disclaimer')).toHaveTextContent(
      'Your name is hidden in this conversation. Others see your role, not your name.',
    );
  });

  it('marks the messages that were new when the conversation opened', () => {
    state.conversation.data = { ...thread, unread_count: 1 };
    state.messages.data = {
      results: [
        message({
          id: 1,
          is_mine: true,
          sender_label: 'Principal Investigator',
        }),
        message({ id: 2 }),
      ],
    };
    renderAt('/auth/messages', <ConversationPanel conversationId={5} />);
    const divider = screen.getByTestId('new-messages-divider');
    expect(divider).toHaveTextContent('New messages');
    expect(
      divider.compareDocumentPosition(screen.getByTestId('message-2')) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('closes the People list after picking someone', async () => {
    const user = userEvent.setup();
    state.conversation.data = { ...thread, can_manage: true };
    renderAt(
      '/auth/messages',
      <ConversationPanel
        conversationId={5}
        recipientOptions={[
          { key: 'reviewer:3', group: 'reviewer', label: 'Reviewer 1' },
          { key: 'chairman', group: 'irc', label: 'Chairman' },
        ]}
      />,
    );
    await user.click(screen.getByTestId('manage-participants'));
    await user.click(await screen.findByPlaceholderText('Select people'));
    await user.click(await screen.findByRole('option', { name: 'Reviewer 1' }));
    await waitFor(() =>
      expect(
        screen.queryByRole('option', { name: 'Chairman' }),
      ).not.toBeInTheDocument(),
    );
  });

  it('does not offer people who are already in the conversation', async () => {
    const user = userEvent.setup();
    state.conversation.data = {
      ...thread,
      can_manage: true,
      present_recipients: ['reviewer:3'],
    };
    renderAt(
      '/auth/messages',
      <ConversationPanel
        conversationId={5}
        recipientOptions={[
          { key: 'reviewer:3', group: 'reviewer', label: 'Reviewer 1' },
          { key: 'chairman', group: 'irc', label: 'Chairman' },
        ]}
      />,
    );
    await user.click(screen.getByTestId('manage-participants'));
    await user.click(await screen.findByPlaceholderText('Select people'));
    expect(
      await screen.findByRole('option', { name: 'Chairman' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('option', { name: 'Reviewer 1' }),
    ).not.toBeInTheDocument();
  });

  it('is read-only when the user cannot write', () => {
    state.conversation.data = { ...thread, can_write: false };
    renderAt('/auth/messages', <ConversationPanel conversationId={5} />);
    expect(screen.getByTestId('conversation-read-only')).toHaveTextContent(
      'read-only',
    );
    expect(screen.queryByTestId('message-composer')).not.toBeInTheDocument();
  });

  it('lets the reviewer answer a payment confirmation request', () => {
    state.conversation.data = {
      ...thread,
      kind: 'reviewer_payment',
      subject: 'Review payments',
    };
    state.messages.data = {
      results: [
        message({
          id: 9,
          sender_label: 'Account',
          message_type: 'request',
          request_kind: 'payment_receipt',
          request_status: 'open',
          payout: 3,
          can_respond: true,
        }),
      ],
    };
    renderAt(
      '/auth/my-review-payments',
      <ConversationPanel conversationId={5} />,
    );
    expect(
      screen.getByText('Payment confirmation request'),
    ).toBeInTheDocument();
    expect(screen.getByTestId('confirm-receipt-3')).toBeInTheDocument();
    expect(screen.getByText('Report a problem')).toBeInTheDocument();
  });
});

describe('ProtocolMessageDrawer', () => {
  const mailbox = {
    protocol: {
      id: 11,
      protocol_num: 'P-0011',
      scientific_title: 'Study of something',
      status: 'under_review',
      status_display: 'Under Review',
      stage: 'pending_resubmission',
      stage_display: 'Pending Resubmission',
      submission_date: '2026-09-01',
      irc_name: 'IRC Alpha',
    },
    my_role: 'Secretary',
    my_side: 'irc',
    is_lead: true,
    writable: true,
    can_start: true,
    recipient_options: [
      {
        key: 'assistant_secretary',
        group: 'irc',
        label: 'Assistant Secretary',
      },
      {
        key: 'research_team',
        group: 'research_team',
        label: 'Whole research team',
      },
    ],
    default_recipients: ['research_team'],
    fee_thread: null,
  };
  const drawer = <ProtocolMessageDrawer protocolId={11} />;

  beforeEach(() => {
    state.mailbox.data = mailbox;
    state.list.data = { results: [thread] };
    state.conversation.data = thread;
    state.messages.data = { results: [message({})] };
  });

  it('shows a Message button with the unread count', () => {
    renderAt('/auth/protocol/review/11/summary', drawer);
    expect(screen.getByTestId('open-message-drawer')).toHaveTextContent('2');
    expect(screen.queryByTestId('message-drawer')).not.toBeInTheDocument();
  });

  it('shows no button when the user has no mailbox', () => {
    state.mailbox.data = undefined;
    renderAt('/auth/protocol/review/11/summary', drawer);
    expect(screen.queryByTestId('open-message-drawer')).not.toBeInTheDocument();
  });

  it('opens on the conversations, with unread ones highlighted', async () => {
    const user = userEvent.setup();
    state.list.data = {
      results: [
        thread,
        { ...thread, id: 6, subject: 'Older', unread_count: 0 },
      ],
    };
    renderAt('/auth/protocol/review/11/summary', drawer);
    await user.click(screen.getByTestId('open-message-drawer'));
    expect(await screen.findByTestId('thread-5')).toHaveTextContent(
      'Consent form question',
    );
    expect(screen.getByTestId('thread-5')).toHaveAttribute('data-unread');
    expect(screen.getByTestId('thread-5')).toHaveTextContent('1 new');
    expect(screen.getByTestId('thread-6')).not.toHaveAttribute('data-unread');
    expect(screen.queryByTestId('compose-thread-form')).not.toBeInTheDocument();
    expect(screen.getByTestId('message-drawer')).toHaveTextContent(
      'You take part as Secretary',
    );
  });

  it('shows "No conversations yet" and a New message button', async () => {
    const user = userEvent.setup();
    state.list.data = { results: [] };
    renderAt('/auth/protocol/review/11/summary?messages=list', drawer);
    expect(
      await screen.findByText('No conversations yet.'),
    ).toBeInTheDocument();
    await user.click(screen.getByTestId('new-thread'));
    expect(
      await screen.findByTestId('compose-thread-form'),
    ).toBeInTheDocument();
    expect(screen.getByTestId('thread-subject')).toHaveValue('');
    expect(screen.getByTestId('compose-thread-form')).toHaveTextContent(
      'Whole research team',
    );
  });

  it('closes the To list after picking a recipient', async () => {
    const user = userEvent.setup();
    renderAt('/auth/protocol/review/11/summary?messages=new', drawer);
    await user.click(await screen.findByTestId('thread-recipients'));
    await user.click(
      await screen.findByRole('option', { name: 'Assistant Secretary' }),
    );
    await waitFor(() =>
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument(),
    );
    expect(screen.getByTestId('compose-thread-form')).toHaveTextContent(
      'Assistant Secretary',
    );
  });

  it('opens straight on a thread from ?messages=<id>', async () => {
    renderAt('/auth/protocol/review/11/summary?messages=5', drawer);
    expect(await screen.findByTestId('conversation-5')).toBeInTheDocument();
    expect(screen.queryByTestId('compose-thread-form')).not.toBeInTheDocument();
  });

  it('has no new message form once the protocol is closed', async () => {
    state.mailbox.data = {
      ...mailbox,
      writable: false,
      can_start: false,
      recipient_options: [],
      default_recipients: [],
    };
    renderAt('/auth/protocol/approved/11/summary?messages=list', drawer);
    expect(
      await screen.findByText(/the protocol is closed/),
    ).toBeInTheDocument();
    expect(screen.queryByTestId('compose-thread-form')).not.toBeInTheDocument();
  });
});

describe('PaymentMessageDrawer (account user)', () => {
  const paymentThread = {
    ...thread,
    id: 9,
    kind: 'reviewer_payment',
    subject: 'Review payments',
    unread_count: 3,
  };

  beforeEach(() => {
    state.payment.data = paymentThread;
    state.conversation.data = paymentThread;
    state.messages.data = {
      results: [message({ id: 20, sender_label: 'Reviewer' })],
    };
  });

  const drawer = (missingBankDetails: boolean) => (
    <PaymentMessageDrawer
      kind="reviewer_payment"
      ircId={7}
      reviewerId={42}
      title="Rex Tester"
      canPay
      missingBankDetails={missingBankDetails}
    />
  );

  it('shows a Message button with the unread count', () => {
    renderAt('/auth/reviewers/42?irc=7', drawer(false));
    expect(screen.getByTestId('open-message-drawer')).toHaveTextContent('3');
    expect(screen.queryByTestId('conversation-9')).not.toBeInTheDocument();
  });

  it('opens on the conversation, with Request bank details when missing', async () => {
    renderAt('/auth/reviewers/42?irc=7&messages=9', drawer(true));
    expect(await screen.findByTestId('conversation-9')).toBeInTheDocument();
    expect(screen.getByTestId('request-bank-details')).toBeInTheDocument();
  });

  it('has no bank details request once they are on file', async () => {
    renderAt('/auth/reviewers/42?irc=7&messages=open', drawer(false));
    expect(await screen.findByTestId('conversation-9')).toBeInTheDocument();
    expect(
      screen.queryByTestId('request-bank-details'),
    ).not.toBeInTheDocument();
  });
});

describe('notification links', () => {
  it('opens the thread from a conversation notification', () => {
    expect(
      generateUrl({
        route_key: 'PROTOCOL_REVIEW_ROUTE',
        type: 'review',
        id: 11,
        step: 'summary',
        messages: 5,
      }),
    ).toBe('/auth/protocol/review/11/summary?messages=5');
    expect(
      generateUrl({
        route_key: 'AUTH_REVIEWER_DETAIL_ROUTE',
        reviewerId: 42,
        irc: 7,
        messages: 9,
      } as never),
    ).toBe('/auth/reviewers/42?irc=7&messages=9');
  });

  it('keeps the thread of notifications sent before the drawer', () => {
    expect(
      generateUrl({
        route_key: 'PROTOCOL_REVIEW_ROUTE',
        type: 'review',
        id: 11,
        step: 'messages',
        thread: 5,
      }),
    ).toBe('/auth/protocol/review/11/messages?thread=5');
  });

  it('keeps other notification links unchanged', () => {
    expect(generateUrl({ route_key: 'AUTH_MY_REVIEW_PAYMENTS_ROUTE' })).toBe(
      '/auth/my-review-payments',
    );
  });
});

describe('recipient options', () => {
  it('groups recipients and shows names only when given', () => {
    const data = recipientSelectData([
      {
        key: 'research_team',
        group: 'research_team',
        label: 'Whole research team',
      },
      {
        key: 'reviewer:3',
        group: 'reviewer',
        label: 'Reviewer 1',
        name: 'Rex',
      },
      { key: 'chairman', group: 'irc', label: 'Chairman' },
    ]);
    expect(data).toEqual([
      {
        group: 'Research team',
        items: [{ value: 'research_team', label: 'Whole research team' }],
      },
      {
        group: 'Reviewers',
        items: [{ value: 'reviewer:3', label: 'Reviewer 1 – Rex' }],
      },
      { group: 'IRC', items: [{ value: 'chairman', label: 'Chairman' }] },
    ]);
  });
});

describe('recipient options with duplicates', () => {
  it('drops duplicate keys so the select does not crash', () => {
    const data = recipientSelectData([
      {
        key: 'team_member:1',
        group: 'research_team',
        label: 'Principal Investigator',
      },
      {
        key: 'team_member:1',
        group: 'research_team',
        label: 'Scientific Contact Person',
      },
    ]);
    expect(data[0].items).toEqual([
      { value: 'team_member:1', label: 'Principal Investigator' },
    ]);
  });
});

describe('payout receipt column', () => {
  it('adds a receipt column and a request action for account users', () => {
    const withActions = payoutColumns({
      canPay: true,
      onRevert: vi.fn(),
      onRequestReceipt: vi.fn(),
    });
    const ids = withActions.map(
      (column) =>
        (column as { accessorKey?: string; id?: string }).accessorKey ??
        (column as { id?: string }).id,
    );
    expect(ids).toContain('receipt_status');
    expect(ids).toContain('actions');
    const readOnly = payoutColumns({ canPay: false, onRevert: vi.fn() });
    expect(
      readOnly.some((column) => (column as { id?: string }).id === 'actions'),
    ).toBe(false);
  });
});
