import { TestProvider } from '@/tests/component/TestProvider';
import CompleteProtocolScreeningModal from '@pages/auth/protocolReview/components/protocolActions/components/CompleteProtocolScreeningModal';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, test, vi } from 'vitest';

afterEach(() => cleanup());

const showToast = vi.hoisted(() => vi.fn());
vi.mock('@mantine/notifications', async (original) => ({
  ...(await original<typeof import('@mantine/notifications')>()),
  notifications: { show: showToast },
}));
// The request succeeds straight away
vi.mock('@hooks/useFetch', () => ({
  default: () => ({
    mutate: (_data: unknown, options: { onSuccess: () => void }) =>
      options.onSuccess(),
  }),
}));
vi.mock('@pages/auth/protocolReview/hooks/useProtocolReviewUtils', () => ({
  default: () => ({ protocolReviewRoute: '/protocol/1/review-and-approval' }),
}));

describe('Complete screening', () => {
  test('confirming shows a success toast', async () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <CompleteProtocolScreeningModal />
        </MemoryRouter>
      </TestProvider>,
    );
    await userEvent.click(
      screen.getByRole('button', {
        name: /protocolReview.screeningActions.submitLabel|Confirm/,
      }),
    );
    expect(showToast).toHaveBeenCalledTimes(1);
    expect(showToast.mock.calls[0][0]).toMatchObject({ color: 'green' });
  });
});
