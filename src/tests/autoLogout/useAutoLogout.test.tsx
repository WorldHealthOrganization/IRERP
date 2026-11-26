import useAppSettings from '@hooks/useAppSettings';
import useAutoLogout, { getInactivityTimeoutMs } from '@hooks/useAutoLogout';
import { renderHook } from '@testing-library/react';
import performLogout from '@utils/logout';
import { vi } from 'vitest';

vi.mock('@hooks/useAppSettings');
vi.mock('@utils/logout', () => ({ default: vi.fn() }));
vi.mock('@mantine/modals', () => ({
  modals: { open: vi.fn(), close: vi.fn() },
}));

const MINUTE = 60 * 1000;

const settings = (value?: string) => ({
  data: {
    data: {
      results:
        value === undefined
          ? []
          : [{ field_key: 'INACTIVITY_TIMEOUT', field_value: value }],
    },
  },
});

describe('getInactivityTimeoutMs', () => {
  it('reads the backend setting in minutes', () => {
    expect(
      getInactivityTimeoutMs([
        { field_key: 'INACTIVITY_TIMEOUT', field_value: '15' },
      ]),
    ).toBe(15 * MINUTE);
  });

  it('falls back to 60 minutes when missing or invalid', () => {
    expect(getInactivityTimeoutMs()).toBe(60 * MINUTE);
    expect(
      getInactivityTimeoutMs([
        { field_key: 'INACTIVITY_TIMEOUT', field_value: 'abc' },
      ]),
    ).toBe(60 * MINUTE);
    expect(
      getInactivityTimeoutMs([
        { field_key: 'INACTIVITY_TIMEOUT', field_value: '0' },
      ]),
    ).toBe(60 * MINUTE);
  });
});

describe('useAutoLogout', () => {
  const idleFor = (minutes: number) =>
    localStorage.setItem('lastActivity', String(Date.now() - minutes * MINUTE));

  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
    localStorage.setItem('irerp_refresh', 'token');
  });

  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  it('logs out after the timeout set on the backend', () => {
    // @ts-expect-error partial query result
    vi.mocked(useAppSettings).mockReturnValue(settings('10'));
    idleFor(11);
    renderHook(() => useAutoLogout());
    vi.advanceTimersByTime(5000);
    expect(performLogout).toHaveBeenCalledWith({ expired: true });
  });

  it('keeps the session within the backend timeout', () => {
    // @ts-expect-error partial query result
    vi.mocked(useAppSettings).mockReturnValue(settings('120'));
    idleFor(61);
    renderHook(() => useAutoLogout());
    vi.advanceTimersByTime(5000);
    expect(performLogout).not.toHaveBeenCalled();
  });

  it('uses 60 minutes when the setting is not available', () => {
    // @ts-expect-error partial query result
    vi.mocked(useAppSettings).mockReturnValue(settings());
    idleFor(61);
    renderHook(() => useAutoLogout());
    vi.advanceTimersByTime(5000);
    expect(performLogout).toHaveBeenCalled();
  });
});
