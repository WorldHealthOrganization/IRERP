import { IProtocolReviewer } from '@/interface/protocol.interface';
import { TestProvider } from '@/tests/component/TestProvider';
import PastPeople, {
  getPastPeople,
} from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/components/workflow/PastPeople';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, test } from 'vitest';

afterEach(() => cleanup());

// The test setup renders translation keys instead of the English text
const W = 'protocolReview.tabs.review.tabs.reviewSummary.workflow';

const person = (data: Partial<IProtocolReviewer>) =>
  ({
    reviewer_role: 'reviewer',
    status: 'assigned',
    reviewer_status: 'accepted',
    ...data,
  }) as IProtocolReviewer;

const reviewers = [
  person({ id: 1, reviewer_name: 'Active One' }),
  person({
    id: 2,
    reviewer_name: 'Early Leaver',
    reviewer_status: 'unassigned',
    unassign_remarks: 'On leave',
    unassigned_at: '2026-10-01T10:00:00Z',
  } as Partial<IProtocolReviewer>),
  person({
    id: 3,
    reviewer_name: 'Recent Decline',
    reviewer_status: 'declined',
    reviewer_comment: 'Conflict of interest',
    updated_at: '2026-10-20T10:00:00Z',
  } as Partial<IProtocolReviewer>),
];

describe('People no longer on the protocol', () => {
  test('only unassigned and declined people, latest first', () => {
    expect(getPastPeople(reviewers).map(({ data }) => data.id)).toEqual([3, 2]);
  });

  test('lists each with when and why they left', () => {
    render(
      <TestProvider>
        <PastPeople reviewers={reviewers} />
      </TestProvider>,
    );
    expect(screen.getByTestId('past-people').textContent).toContain(
      `${W}.history.title`,
    );
    const rows = screen.getAllByTestId('past-person');
    expect(rows).toHaveLength(2);
    expect(rows[0].textContent).toContain('Recent Decline');
    expect(rows[1].textContent).toContain('Early Leaver');
    expect(rows[1].textContent).toContain(`${W}.history.reason`);
  });

  test('nothing when everyone is still on the protocol', () => {
    render(
      <TestProvider>
        <PastPeople reviewers={[reviewers[0]]} />
      </TestProvider>,
    );
    expect(screen.queryByTestId('past-people')).toBeNull();
  });
});
