import { TestProvider } from '@/tests/component/TestProvider';
import useProtocolReview from '@/queries/protocolQuery';
import useFetch from '@hooks/useFetch';
import DecisionLetter from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/components/protocolDecision/components/DecisionLetter';
import DecisionLetterView from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/components/protocolDecision/components/DecisionLetterView';
import useReviewSummary from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/hooks/useReviewSummary';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

afterEach(() => cleanup());

vi.mock('@/queries/protocolQuery', () => ({
  default: vi.fn(),
  protocolQueryOptions: (id: ID) => ({ queryKey: ['protocols', id] }),
  protocolReViewQueryOptions: (id: ID) => ({
    queryKey: ['dwarf-protocol-object', id],
  }),
}));
vi.mock('@hooks/useFetch', () => ({ default: vi.fn() }));
vi.mock(
  '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/hooks/useReviewSummary',
  () => ({ default: vi.fn() }),
);

const uploaded = {
  id: 9,
  title: 'letter.pdf',
  file: 'http://x/media/protected/letter.pdf',
  uploaded_by: 'Namita',
  uploaded_at: '2026-10-13T10:00:00Z',
};

function setup({
  status = 'approved',
  canManage = true,
  file = null as typeof uploaded | null,
  letter = '<p>Generated</p>',
} = {}) {
  const protocol = {
    about: { decision_letter: letter, decision_letter_file: file },
  };
  vi.mocked(useProtocolReview).mockReturnValue([protocol, {}] as never);
  vi.mocked(useFetch).mockReturnValue({
    data: { data: { download_url: 'http://x/letter.pdf' } },
    mutate: vi.fn(),
    isPending: false,
  } as never);
  vi.mocked(useReviewSummary).mockReturnValue({
    status,
    stage: 'initial_submission',
    isAdminSecretaryRole: canManage,
    canManageDecisionLetter: canManage,
    protocol,
  } as never);
}

function renderIt(node: React.ReactNode) {
  return render(
    <TestProvider>
      <MemoryRouter>{node}</MemoryRouter>
    </TestProvider>,
  );
}

describe('Decision letter upload', () => {
  beforeEach(() => vi.clearAllMocks());

  test('before a letter exists it can be drafted or uploaded', () => {
    setup({ status: 'under_review', letter: '' });
    renderIt(<DecisionLetter />);
    expect(screen.getByTestId('decision-letter-upload-button')).toBeTruthy();
  });

  test('the secretariat can replace the letter of an approved protocol', () => {
    setup();
    renderIt(<DecisionLetterView />);
    expect(
      screen.getByTestId('decision-letter-replace-button').textContent,
    ).toContain('Upload letter');
  });

  test('an uploaded letter is marked and can be replaced or removed', () => {
    setup({ file: uploaded });
    renderIt(<DecisionLetterView />);
    expect(screen.getByText('Uploaded letter')).toBeTruthy();
    expect(
      screen.getByTestId('decision-letter-replace-button').textContent,
    ).toContain('Replace upload');
    expect(screen.getByTestId('decision-letter-remove-button')).toBeTruthy();
  });

  test('researchers and reviewers cannot change the letter', () => {
    setup({ canManage: false, file: uploaded });
    renderIt(<DecisionLetterView />);
    expect(screen.queryByTestId('decision-letter-replace-button')).toBeNull();
    expect(screen.queryByTestId('decision-letter-remove-button')).toBeNull();
  });
});
