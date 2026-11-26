import { TestProvider } from '@/tests/component/TestProvider';
import useProtocolReview from '@/queries/protocolQuery';
import ScheduleMeeting from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/components/scheduleMeeting';
import useReviewSummary from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/hooks/useReviewSummary';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, test, vi } from 'vitest';

afterEach(() => cleanup());

vi.mock('@/queries/protocolQuery', () => ({ default: vi.fn() }));
vi.mock(
  '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/hooks/useReviewSummary',
  () => ({ default: vi.fn() }),
);

function renderCard(about: Record<string, unknown>) {
  vi.mocked(useProtocolReview).mockReturnValue([
    { about, review_and_approval: {} },
  ] as never);
  vi.mocked(useReviewSummary).mockReturnValue({
    canMarkFullBoardMeeting: false,
    isFullBoardMeetingCompleted: true,
  } as never);
  render(
    <TestProvider>
      <MemoryRouter>
        <ScheduleMeeting />
      </MemoryRouter>
    </TestProvider>,
  );
}

describe('Board meeting outcome on the protocol', () => {
  test('shows the decision, issues and remarks of the completed meeting', () => {
    renderCard({
      is_marked_for_meeting: false,
      meeting_feedback: 'Major revision - Discussed',
      meeting_outcome: {
        meeting_id: 5,
        meeting_number: 481,
        meeting_date: '2026-10-14',
        decision: 'major_revision',
        decision_display: 'Major revision',
        technical_issues: 'Recalculate the sample size.',
        ethical_issues: '',
        informed_consent_issues: '',
        remarks: 'Discussed',
      },
    });
    const outcome = screen.getByTestId('meeting-outcome');
    expect(outcome.textContent).toContain('Major revision');
    expect(outcome.textContent).toContain('Recalculate the sample size.');
    expect(outcome.textContent).toContain('Discussed');
  });

  test('falls back to the feedback text without a recorded outcome', () => {
    renderCard({ is_marked_for_meeting: false, meeting_feedback: 'Noted' });
    expect(screen.queryByTestId('meeting-outcome')).toBeNull();
    expect(screen.getByText('Noted')).toBeTruthy();
  });
});
