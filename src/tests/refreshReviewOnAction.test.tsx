import useRefreshReviewOnAction from '@pages/auth/protocolReview/hooks/useRefreshReviewOnAction';
import {
  MutationObserver,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

function setup(protocolId: ID) {
  const client = new QueryClient();
  const spy = vi.spyOn(client, 'invalidateQueries');
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  renderHook(() => useRefreshReviewOnAction(protocolId), { wrapper });
  const run = (fn: () => Promise<unknown>) =>
    new MutationObserver(client, { mutationFn: fn }).mutate().catch(() => {});
  return { spy, run };
}

const matches = (spy: ReturnType<typeof vi.spyOn>, queryKey: unknown[]) => {
  const { predicate } = spy.mock.calls[0][0] as {
    predicate: (q: { queryKey: unknown[] }) => boolean;
  };
  return predicate({ queryKey });
};

describe('useRefreshReviewOnAction', () => {
  it('refetches this protocol’s queries after an action succeeds', async () => {
    const { spy, run } = setup(2107);
    await run(() => Promise.resolve('ok'));
    await waitFor(() => expect(spy).toHaveBeenCalled());

    expect(matches(spy, ['dwarf-protocol-object', '2107'])).toBe(true);
    expect(matches(spy, ['/protocols/reviewers/', 2107, 'x'])).toBe(true);
    expect(
      matches(spy, ['/protocols/reviewers/?protocol=2107&status=c', null]),
    ).toBe(true);
    expect(matches(spy, ['/irc/assistant-members/', 'irc=50'])).toBe(true);
    // Other protocols and ids that only contain the number are left alone
    expect(matches(spy, ['dwarf-protocol-object', '21070'])).toBe(false);
    expect(matches(spy, ['/notifications/', 12107])).toBe(false);
  });

  it('does nothing when the action fails', async () => {
    const { spy, run } = setup(2107);
    await run(() => Promise.reject(new Error('no')));
    await new Promise((r) => setTimeout(r, 20));
    expect(spy).not.toHaveBeenCalled();
  });
});
