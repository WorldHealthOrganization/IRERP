import { TestProvider } from '@/tests/component/TestProvider';
import useProtocolReview from '@/queries/protocolQuery';
import useProtocolComments from '@pages/auth/protocolReview/hooks/useProtocolComments';
import ProtocolDecision from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/components/protocolDecision';
import useReviewSummary from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/hooks/useReviewSummary';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, test, vi } from 'vitest';

afterEach(() => {
  cleanup();
  localStorage.clear();
});

vi.mock(
  '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/hooks/useReviewSummary',
  () => ({ default: vi.fn() }),
);
vi.mock('@/queries/protocolQuery', () => ({ default: vi.fn() }));
vi.mock('@pages/auth/protocolReview/hooks/useProtocolComments', () => ({
  default: vi.fn(),
}));
// A Mantine Select is very slow to open in jsdom: list the options as buttons that
// choose them, disabled like the real options
vi.mock('@components/Form/Elements', () => ({
  default: ({
    data,
    value,
    onChange,
  }: {
    data: { value: string; label: string; disabled?: boolean }[];
    value: string | null;
    onChange: (value: string) => void;
  }) => (
    <div data-testid="decision-select" data-value={value ?? ''}>
      {data.map((option) => (
        <button
          key={option.value}
          type="button"
          disabled={option.disabled}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  ),
}));

function setup(flagged: { is_resolved: boolean }[]) {
  vi.mocked(useReviewSummary).mockReturnValue({
    stage: 'initial_submission',
    isChairman: false,
    hasDraftedDecisionLetter: false,
  } as never);
  vi.mocked(useProtocolReview).mockReturnValue([
    { summary: {}, about: {}, review_and_approval: {} },
  ] as never);
  vi.mocked(useProtocolComments).mockReturnValue([
    flagged.length ? [{ tab: 'methodology', comments: flagged }] : [],
    { isLoading: false },
  ] as never);
  render(
    <TestProvider>
      <MemoryRouter>
        <ProtocolDecision hideTitle />
      </MemoryRouter>
    </TestProvider>,
  );
}

const chosen = () => screen.getByTestId('decision-select').dataset.value;
const approved = () =>
  screen.getByRole('button', { name: 'Approved' }) as HTMLButtonElement;

describe('Protocol decision with flagged comments', () => {
  test('Approved is shown but disabled, with the reason, while comments are open', () => {
    setup([{ is_resolved: false }]);
    expect(approved().disabled).toBe(true);
    expect(screen.getByTestId('approve-disabled-note')).toBeTruthy();
  });

  test('the other decisions can still be chosen', async () => {
    setup([{ is_resolved: false }]);
    await userEvent.click(
      screen.getByRole('button', { name: 'Minor Revision' }),
    );
    expect(chosen()).toBe('minor_revision');
  });

  test('once every flagged comment is resolved, Approved can be chosen', async () => {
    setup([{ is_resolved: true }]);
    expect(screen.queryByTestId('approve-disabled-note')).toBeNull();
    await userEvent.click(approved());
    expect(chosen()).toBe('approved');
  });

  test('without flagged comments there is nothing to explain', () => {
    setup([]);
    expect(approved().disabled).toBe(false);
    expect(screen.queryByTestId('approve-disabled-note')).toBeNull();
  });
});
