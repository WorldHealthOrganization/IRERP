import { TestProvider } from '@/tests/component/TestProvider';
import { PROTOCOL_REVIEW_TYPES, PROTOCOL_STATUS } from '@/constants/protocols';
import useProtocolReview from '@/queries/protocolQuery';
import ScheduleMeeting from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/components/scheduleMeeting';
import useReviewSummary from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/hooks/useReviewSummary';
import { handleOpenForwardToSubmitterModal } from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/secretaryReviewSummary/screeningReviewSummary/components/secretaryProtocolActions/components/ForwardToSubmitterModal';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, test, vi } from 'vitest';

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

vi.mock('@pages/auth/protocolReview/hooks/useIsLeadSecretary', () => ({
  default: () => true,
}));
vi.mock('@/queries/protocolQuery', () => ({ default: vi.fn() }));
const rolePermission = vi.hoisted(() => ({ role: 'secretary' }));
vi.mock('@utils/rolePermissions', () => ({
  useRolePermission: () => ({
    role: rolePermission.role,
    isSuperAdmin: false,
    checkPermission: (roles: string[]) => roles.includes(rolePermission.role),
  }),
}));
vi.mock(
  '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/hooks/useReviewSummary',
  () => ({ default: vi.fn() }),
);
vi.mock(
  '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/secretaryReviewSummary/screeningReviewSummary/components/secretaryProtocolActions/components/ForwardToSubmitterModal',
  () => ({ handleOpenForwardToSubmitterModal: vi.fn() }),
);

const RETURN_BUTTON = 'return-to-submitter-before-meeting';
const REMOVE_BUTTON = 'remove-from-meeting';

function renderMeetingStep({
  reviewType = PROTOCOL_REVIEW_TYPES.FULL_BOARD_REVIEW,
  about = {},
  summary = {},
  openMeeting = null,
}: {
  reviewType?: PROTOCOL_REVIEW_TYPES;
  about?: Record<string, unknown>;
  summary?: Record<string, unknown>;
  openMeeting?: Record<string, unknown> | null;
} = {}) {
  vi.mocked(useProtocolReview).mockReturnValue([
    {
      about: { is_marked_for_meeting: false, ...about },
      review_and_approval: {
        review_type: reviewType,
        open_meeting: openMeeting,
      },
    },
  ] as never);
  vi.mocked(useReviewSummary).mockReturnValue({
    canMarkFullBoardMeeting: true,
    isReadyForMeetingMarking: true,
    isAdminSecretaryRole: true,
    isFullBoardMeetingCompleted: false,
    canManageDecisionLetter: true,
    isChairmanForwarded: false,
    status: PROTOCOL_STATUS.UNDER_REVIEW,
    ...summary,
  } as never);
  render(
    <TestProvider>
      <MemoryRouter>
        <ScheduleMeeting />
      </MemoryRouter>
    </TestProvider>,
  );
}

describe('Full board protocol before the meeting', () => {
  test('the secretary can return it to the submitter instead of marking it', async () => {
    renderMeetingStep();
    await userEvent.setup().click(screen.getByTestId(RETURN_BUTTON));
    expect(handleOpenForwardToSubmitterModal).toHaveBeenCalledWith();
  });

  test('not once the meeting has given its feedback', () => {
    renderMeetingStep({ about: { meeting_feedback: 'Discussed' } });
    expect(screen.queryByTestId(RETURN_BUTTON)).toBeNull();
  });

  test('not for an expedited protocol', () => {
    renderMeetingStep({ reviewType: PROTOCOL_REVIEW_TYPES.EXPEDITED_REVIEW });
    expect(screen.queryByTestId(RETURN_BUTTON)).toBeNull();
  });

  test('not for someone who cannot act for the secretariat', () => {
    renderMeetingStep({ summary: { canManageDecisionLetter: false } });
    expect(screen.queryByTestId(RETURN_BUTTON)).toBeNull();
  });

  test('not after approval', () => {
    renderMeetingStep({ summary: { status: PROTOCOL_STATUS.APPROVED } });
    expect(screen.queryByTestId(RETURN_BUTTON)).toBeNull();
  });

  test('an assistant can return it but not mark it for a meeting', () => {
    renderMeetingStep({
      summary: { canMarkFullBoardMeeting: false, isAdminSecretaryRole: false },
    });
    expect(screen.getByTestId(RETURN_BUTTON)).toBeTruthy();
    expect(
      screen.queryByText(
        'protocolReview.tabs.review.tabs.reviewSummary.meeting.btnLabel',
      ),
    ).toBeNull();
  });
});

describe('Removing a protocol from the meeting list', () => {
  test('the lead can remove a marked protocol', () => {
    renderMeetingStep({ about: { is_marked_for_meeting: true } });
    expect(screen.getByTestId(REMOVE_BUTTON)).toBeTruthy();
  });

  test('not for an acting secretary, who is not an IRC secretary', () => {
    rolePermission.role = 'member';
    renderMeetingStep({ about: { is_marked_for_meeting: true } });
    expect(screen.queryByTestId(REMOVE_BUTTON)).toBeNull();
    rolePermission.role = 'secretary';
  });

  test('an acting secretary sees only the meeting they are invited to', () => {
    rolePermission.role = 'member';
    renderMeetingStep({
      about: { is_marked_for_meeting: true },
      openMeeting: {
        status: 'scheduled',
        meeting_date: '2026-11-20',
        can_manage: false,
        is_invited: true,
        is_pending_for_protocol: true,
      },
    });
    expect(screen.getByTestId('invited-meeting')).toBeTruthy();
    rolePermission.role = 'secretary';
  });

  test('not once it is on a scheduled meeting', () => {
    renderMeetingStep({
      about: { is_marked_for_meeting: true },
      openMeeting: { status: 'scheduled', includes_protocol: true },
    });
    expect(screen.queryByTestId(REMOVE_BUTTON)).toBeNull();
  });

  test('not for other secretaries', () => {
    renderMeetingStep({
      about: { is_marked_for_meeting: true },
      summary: { isAdminSecretaryRole: false },
    });
    expect(screen.queryByTestId(REMOVE_BUTTON)).toBeNull();
  });
});
