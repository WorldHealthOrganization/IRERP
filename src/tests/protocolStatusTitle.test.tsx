import { TestProvider } from '@/tests/component/TestProvider';
import useProtocolReview from '@/queries/protocolQuery';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import useProtocolReviewer from '@pages/auth/protocolReview/hooks/useProtocolReviewer';
import ProtocolStatusInitialSubmission from '@pages/auth/protocolReview/reviewPages/components/protocolStatus/initialSubmission';
import ProtocolStatusRevisedSubmission from '@pages/auth/protocolReview/reviewPages/components/protocolStatus/RevisedSubmission';
import { cleanup, render, screen } from '@testing-library/react';
import { ReactNode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, test, vi } from 'vitest';

afterEach(() => cleanup());

vi.mock('@/queries/protocolQuery', () => ({ default: vi.fn() }));
vi.mock('@pages/auth/protocolReview/hooks/useProtocolReviewUtils', () => ({
  default: vi.fn(),
}));
vi.mock('@pages/auth/protocolReview/hooks/useProtocolReviewer', () => ({
  default: vi.fn(),
}));
// The message and the buttons under the title are covered elsewhere
vi.mock(
  '@pages/auth/protocolReview/reviewPages/components/protocolStatus/initialSubmission/components/InitialSubmissionContent',
  () => ({ default: () => null }),
);
vi.mock(
  '@pages/auth/protocolReview/reviewPages/components/protocolStatus/initialSubmission/components/InitialSubmissionAction',
  () => ({ default: () => null }),
);
vi.mock(
  '@pages/auth/protocolReview/reviewPages/components/protocolStatus/RevisedSubmission/components/RevisedSubmissionContent',
  () => ({ default: () => null }),
);
vi.mock(
  '@pages/auth/protocolReview/reviewPages/components/protocolStatus/RevisedSubmission/components/RevisedSubmissionAction',
  () => ({ default: () => null }),
);

function setup(status: string, node: ReactNode) {
  vi.mocked(useProtocolReviewUtils).mockReturnValue({
    status,
    protocol: { summary: { status } },
    isAmendment: false,
    isPureSecretaryRole: false,
  } as never);
  vi.mocked(useProtocolReview).mockReturnValue([
    { summary: { status } },
  ] as never);
  vi.mocked(useProtocolReviewer).mockReturnValue([[], {}] as never);
  render(
    <TestProvider>
      <MemoryRouter>{node}</MemoryRouter>
    </TestProvider>,
  );
}

const title = () => screen.getByTestId('protocol-status-title').textContent;

describe('Summary status title', () => {
  test('a new submission being screened is an initial submission', () => {
    setup('under_initial_screening', <ProtocolStatusInitialSubmission />);
    expect(title()).toBe('Initial Submission');
  });

  test('once screened it is under review, though the stage is still initial submission', () => {
    setup('under_review', <ProtocolStatusInitialSubmission />);
    expect(title()).toBe('Protocol Under Review');
  });

  test('a resubmission says when it is under review', () => {
    setup('under_initial_screening', <ProtocolStatusRevisedSubmission />);
    expect(title()).toBe('Revised Submission');
    cleanup();
    setup('under_review', <ProtocolStatusRevisedSubmission />);
    expect(title()).toBe('Revised Submission Under Review');
  });
});
