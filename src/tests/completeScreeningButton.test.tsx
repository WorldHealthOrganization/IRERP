import { TestProvider } from '@/tests/component/TestProvider';
import CompleteScreeningButton from '@pages/auth/protocolReview/components/protocolActions/components/CompleteScreeningButton';
import useProtocolActiveReview from '@pages/auth/protocolReview/hooks/useProtocolActiveReview';
import useProtocolComments from '@pages/auth/protocolReview/hooks/useProtocolComments';
import useProtocolReviewer from '@pages/auth/protocolReview/hooks/useProtocolReviewer';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, test, vi } from 'vitest';

afterEach(() => cleanup());

vi.mock('@pages/auth/protocolReview/hooks/useIsLeadSecretary', () => ({
  default: () => true,
}));
vi.mock('@pages/auth/protocolReview/hooks/useProtocolReviewUtils', () => ({
  default: vi.fn(),
}));
vi.mock('@pages/auth/protocolReview/hooks/useProtocolActiveReview', () => ({
  default: vi.fn(),
}));
vi.mock('@pages/auth/protocolReview/hooks/useProtocolComments', () => ({
  default: vi.fn(),
}));
vi.mock('@pages/auth/protocolReview/hooks/useProtocolReviewer', () => ({
  default: vi.fn(),
}));

function setup({
  role,
  assistantStatus,
  stage = 'initial_submission',
}: {
  role: 'lead' | 'assistant';
  assistantStatus?: { status: string; reviewer_status: string };
  stage?: string;
}) {
  vi.mocked(useProtocolReviewUtils).mockReturnValue({
    protocol: { review_and_approval: { has_assigned_ms: true } },
    status: 'under_initial_screening',
    stage,
    isPureSecretaryRole: role === 'lead',
    isAssistantSecretaryRole: role === 'assistant',
  } as never);
  vi.mocked(useProtocolActiveReview).mockReturnValue([
    role === 'assistant' ? { status: 'assigned' } : undefined,
  ] as never);
  vi.mocked(useProtocolComments).mockReturnValue([
    [],
    { isLoading: false },
  ] as never);
  vi.mocked(useProtocolReviewer).mockReturnValue([
    assistantStatus ? [assistantStatus] : [],
    { isLoading: false },
  ] as never);
  render(
    <TestProvider>
      <MemoryRouter initialEntries={['/auth/protocol/screening/12/summary']}>
        <Routes>
          <Route
            path="/auth/protocol/:type/:id/:step"
            element={<CompleteScreeningButton />}
          />
        </Routes>
      </MemoryRouter>
    </TestProvider>,
  );
}

const screening = { status: 'assigned', reviewer_status: 'accepted' };

describe('Complete Screening', () => {
  test('the lead cannot complete while the assistant secretary is screening', () => {
    setup({ role: 'lead', assistantStatus: screening });
    expect(screen.queryByTestId('complete-screening')).toBeNull();
  });

  test('from round 2 the lead does not wait for the assistant', () => {
    setup({
      role: 'lead',
      assistantStatus: screening,
      stage: 'revised_resubmission',
    });
    expect(screen.getByTestId('complete-screening')).toBeTruthy();
  });

  test('the lead can complete once the assistant has finished', () => {
    setup({
      role: 'lead',
      assistantStatus: { status: 'completed', reviewer_status: 'accepted' },
    });
    expect(screen.getByTestId('complete-screening')).toBeTruthy();
  });

  test('the lead can complete when nobody else screens it', () => {
    setup({ role: 'lead' });
    expect(screen.getByTestId('complete-screening')).toBeTruthy();
  });

  test('the assigned assistant secretary can complete it', () => {
    setup({ role: 'assistant', assistantStatus: screening });
    expect(screen.getByTestId('complete-screening')).toBeTruthy();
  });
});
