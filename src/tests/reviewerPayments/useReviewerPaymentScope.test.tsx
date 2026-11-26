import useReviewerPaymentScope from '@/pages/auth/reviewerPayments/hooks/useReviewerPaymentScope';
import { useUserQuery } from '@hooks/useUserQuery';
import { renderHook } from '@testing-library/react';
import { useSelector } from 'react-redux';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { vi, type Mock } from 'vitest';

vi.mock('@hooks/useUserQuery');
vi.mock('react-redux', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-redux')>()),
  useSelector: vi.fn(),
}));

const setup = ({
  accountIrcs = [] as { id: number; name: string }[],
  myIrcs = [] as object[],
  path = '/auth/reviewer-payments',
} = {}) => {
  (useUserQuery as unknown as Mock).mockReturnValue({
    data: { data: { account_ircs: accountIrcs } },
    isLoading: false,
  });
  (useSelector as unknown as Mock).mockImplementation((selector) =>
    selector({ irc: { myIrcs } }),
  );
  return renderHook(
    () => ({ scope: useReviewerPaymentScope(), location: useLocation() }),
    {
      wrapper: ({ children }) => (
        <MemoryRouter initialEntries={[path]}>{children}</MemoryRouter>
      ),
    },
  );
};

const member = (id: number, role: string, status = 'active') => ({
  irc: { id, irc_status: 'active' },
  role,
  status,
});

describe('useReviewerPaymentScope', () => {
  it('lets account users pay and fills in their IRC (period stays all time)', () => {
    const { result } = setup({ accountIrcs: [{ id: 9, name: 'IRC Nine' }] });
    expect(result.current.scope).toMatchObject({
      canView: true,
      canPay: true,
      isReady: true,
      ircId: '9',
    });
    expect(result.current.scope.fromMonth).toBeUndefined();
    expect(result.current.scope.toMonth).toBeUndefined();
  });

  it('does not fill in the IRC when disabled', () => {
    (useUserQuery as unknown as Mock).mockReturnValue({
      data: { data: { account_ircs: [{ id: 9, name: 'IRC Nine' }] } },
      isLoading: false,
    });
    (useSelector as unknown as Mock).mockImplementation((selector) =>
      selector({ irc: { myIrcs: [] } }),
    );
    const { result } = renderHook(
      () => ({
        scope: useReviewerPaymentScope(false),
        location: useLocation(),
      }),
      {
        wrapper: ({ children }) => (
          <MemoryRouter initialEntries={['/auth/reviewers']}>
            {children}
          </MemoryRouter>
        ),
      },
    );
    expect(result.current.location.search).toBe('');
    expect(result.current.scope.ircId).toBeUndefined();
  });

  it('gives secretaries and secretary admins read-only access', () => {
    for (const role of ['secretary', 'secretary_admin']) {
      const { result } = setup({
        myIrcs: [member(3, role)],
        path: '/auth/reviewers?irc=3&from_month=2026-08&to_month=2026-09',
      });
      expect(result.current.scope).toMatchObject({
        canView: true,
        canPay: false,
        fromMonth: '2026-08',
        toMonth: '2026-09',
      });
    }
  });

  it('denies IRC admins, members, inactive secretaries and other IRCs', () => {
    const { result } = setup({
      accountIrcs: [{ id: 9, name: 'IRC Nine' }],
      myIrcs: [
        member(4, 'admin'),
        member(5, 'member'),
        member(6, 'secretary', 'resigned'),
      ],
      path: '/auth/reviewers?irc=4',
    });
    expect(result.current.scope).toMatchObject({
      canView: false,
      canPay: false,
    });
  });
});
