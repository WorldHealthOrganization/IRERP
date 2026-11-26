import { TestProvider } from '@/tests/component/TestProvider';
import ReviewersOverallComments from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/components/ReviewersOverallComments';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, test, vi, type Mock } from 'vitest';

const mockSecretary = {
  id: '1',
  submission: 339,
  comment_text: 'Secretary overall comment',
  fullname: 'Alice Secretary',
  comment_by: 'secretary',
  status: 'under_initial_screening',
};

const mockAssistantSecretary = {
  id: '2',
  submission: 339,
  comment_text: 'Assistant secretary overall comment',
  fullname: 'Bob Assistant',
  comment_by: 'assistant_secretary',
  status: 'under_initial_screening',
};

const mockReviewerOne = {
  id: '3',
  submission: 339,
  comment_text: 'Reviewer one overall comment',
  fullname: 'Carol Reviewer',
  comment_by: 'reviewer',
  status: 'under_initial_screening',
};

const mockReviewerTwo = {
  id: '4',
  submission: 339,
  comment_text: 'Reviewer two overall comment',
  fullname: 'Dave Reviewer',
  comment_by: 'reviewer',
  status: 'under_initial_screening',
};

const mockSubmitter = {
  id: '5',
  submission: 339,
  comment_text: 'Submitter overall comment',
  fullname: 'Submitter User',
  comment_by: 'submitter',
  status: 'under_initial_screening',
};

vi.mock('@pages/auth/protocolReview/hooks/useLatestOverallComments', () => ({
  default: vi.fn(),
}));

import useLatestOverallComments from '@pages/auth/protocolReview/hooks/useLatestOverallComments';

const mockUseLatestOverallComments =
  useLatestOverallComments as unknown as Mock;

function renderComponent() {
  return render(
    <TestProvider>
      <MemoryRouter>
        <ReviewersOverallComments />
      </MemoryRouter>
    </TestProvider>,
  );
}

describe('ReviewersOverallComments component', () => {
  test('renders section and one comment card per reviewer role', () => {
    mockUseLatestOverallComments.mockReturnValue([
      [mockSecretary, mockAssistantSecretary, mockReviewerOne],
      {} as never,
    ]);
    renderComponent();

    expect(
      screen.getByTestId('reviewers-overall-comments'),
    ).toBeInTheDocument();
    expect(screen.getByTestId('overall-comment-secretary')).toBeInTheDocument();
    expect(
      screen.getByTestId('overall-comment-assistant_secretary'),
    ).toBeInTheDocument();
    expect(screen.getByTestId('overall-comment-reviewer')).toBeInTheDocument();

    expect(screen.getByText('Secretary overall comment')).toBeInTheDocument();
    expect(
      screen.getByText('Assistant secretary overall comment'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Reviewer one overall comment'),
    ).toBeInTheDocument();
  });

  test('renders multiple reviewers and keeps identity anonymous', () => {
    mockUseLatestOverallComments.mockReturnValue([
      [mockReviewerOne, mockReviewerTwo],
      {} as never,
    ]);
    renderComponent();

    expect(
      screen.getByTestId('reviewers-overall-comments'),
    ).toBeInTheDocument();
    expect(screen.getAllByTestId('overall-comment-reviewer')).toHaveLength(2);
    expect(
      screen.getByText('Reviewer one overall comment'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Reviewer two overall comment'),
    ).toBeInTheDocument();

    expect(screen.queryByText('Carol Reviewer')).not.toBeInTheDocument();
    expect(screen.queryByText('Dave Reviewer')).not.toBeInTheDocument();
  });

  test('excludes non-reviewer roles such as submitter', () => {
    mockUseLatestOverallComments.mockReturnValue([
      [mockSecretary, mockSubmitter],
      {} as never,
    ]);
    renderComponent();

    expect(screen.getByTestId('overall-comment-secretary')).toBeInTheDocument();
    expect(
      screen.queryByTestId('overall-comment-submitter'),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText('Submitter overall comment'),
    ).not.toBeInTheDocument();
  });

  test('renders nothing when there are no comments', () => {
    mockUseLatestOverallComments.mockReturnValue([[], {} as never]);
    renderComponent();

    expect(
      screen.queryByTestId('reviewers-overall-comments'),
    ).not.toBeInTheDocument();
  });
});
