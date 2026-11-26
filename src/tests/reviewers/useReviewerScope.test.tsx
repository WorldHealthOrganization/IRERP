import useReviewerScope from '@/pages/auth/reviewers/hooks/useReviewerScope';
import { useUserQuery } from '@hooks/useUserQuery';
import useReportIrcAdmin from '@pages/auth/reportsAndAnalytics/hooks/useReportIrcAdmin';
import { renderHook } from '@testing-library/react';
import { useSelector } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { vi, type Mock } from 'vitest';

vi.mock('@hooks/useUserQuery');
vi.mock('@pages/auth/reportsAndAnalytics/hooks/useReportIrcAdmin');
vi.mock('react-redux', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-redux')>()),
  useSelector: vi.fn(),
}));

const setup = ({
  isSuperAdmin = false,
  ircAdminIrc = null as string | null,
  myIrcs = [] as object[],
  accountIrcs = [] as { id: number; name: string }[],
  path = '/auth/reviewers',
} = {}) => {
  (useReportIrcAdmin as unknown as Mock).mockReturnValue({
    isSuperAdmin,
    isIrcAdmin: !!ircAdminIrc,
    ircId: ircAdminIrc,
    ircName: null,
  });
  (useUserQuery as unknown as Mock).mockReturnValue({
    data: { data: { is_superuser: isSuperAdmin, account_ircs: accountIrcs } },
    isLoading: false,
  });
  (useSelector as unknown as Mock).mockImplementation((selector) =>
    selector({ irc: { myIrcs } }),
  );
  return renderHook(() => useReviewerScope(), {
    wrapper: ({ children }) => (
      <MemoryRouter initialEntries={[path]}>{children}</MemoryRouter>
    ),
  });
};

const secretaryOf = (id: number, status = 'active') => ({
  irc: { id, irc_status: 'active' },
  role: 'secretary',
  status,
});

describe('useReviewerScope', () => {
  it('lets super admin view every IRC', () => {
    const { result } = setup({ isSuperAdmin: true });
    expect(result.current).toMatchObject({ canView: true, isReady: true });
    expect(result.current.ircId).toBeUndefined();
  });

  it('scopes IRC admins to their IRC', () => {
    const { result } = setup({ ircAdminIrc: '4' });
    expect(result.current).toMatchObject({
      canView: true,
      isReady: true,
      ircId: '4',
    });
  });

  it('scopes active IRC secretaries to their IRC', () => {
    const { result } = setup({ myIrcs: [secretaryOf(3)] });
    expect(result.current).toMatchObject({
      canView: true,
      isReady: true,
      ircId: '3',
    });
  });

  it('scopes account users to their IRC', () => {
    const { result } = setup({ accountIrcs: [{ id: 9, name: 'IRC Nine' }] });
    expect(result.current).toMatchObject({
      canView: true,
      isReady: true,
      ircId: '9',
    });
  });

  it('keeps the IRC from the URL', () => {
    const { result } = setup({
      accountIrcs: [
        { id: 9, name: 'IRC Nine' },
        { id: 10, name: 'IRC Ten' },
      ],
      path: '/auth/reviewers?irc=10',
    });
    expect(result.current.ircId).toBe('10');
  });

  it('denies other users, including inactive secretaries and members', () => {
    const { result } = setup({
      myIrcs: [
        secretaryOf(3, 'resigned'),
        {
          irc: { id: 5, irc_status: 'active' },
          role: 'member',
          status: 'active',
        },
      ],
    });
    expect(result.current).toMatchObject({ canView: false, isReady: false });
  });
});
