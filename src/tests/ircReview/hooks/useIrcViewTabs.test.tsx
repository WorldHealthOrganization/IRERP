import { renderHook } from '@testing-library/react';
import { vi } from 'vitest';

// Mock dependencies
vi.mock('@hooks/useFetch', () => ({
  default: vi.fn(),
}));
vi.mock('@hooks/useAppSettings', () => ({
  usePlatformSettings: vi.fn(),
}));
vi.mock('@/route-names', () => ({
  AUTH_IRC_REGISTER_REVIEW_ROUTE_WITH_TYPE: '/irc/:id/:type',
}));

import { usePlatformSettings } from '@hooks/useAppSettings';
import useFetch from '@hooks/useFetch';
import useIrcTabs from '@pages/auth/ircReview/hooks/useIrcViewTabs';

describe('useIrcTabs', () => {
  const mockedUseFetch = useFetch as unknown as ReturnType<typeof vi.fn>;
  const mockedUsePlatformSettings =
    usePlatformSettings as unknown as ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns all tabs with full permissions for admin role', () => {
    mockedUseFetch.mockReturnValue({
      data: {
        data: {
          results: [],
        },
      },
    });
    mockedUsePlatformSettings.mockReturnValue({
      settings: { erc_name: 'TestERC' },
    });

    const { result } = renderHook(() =>
      useIrcTabs({ id: '123', role: 'admin' }),
    );

    expect(result.current.permission).toEqual({
      summary: true,
      details: true,
      research_profile: true,
      membership: true,
      documents: true,
      physical_visit: true,
    });

    expect(result.current.tabs).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: 'summary',
          label: 'Summary',
          path: '/irc/123/summary',
          isAllowed: true,
        }),
        expect.objectContaining({
          id: 'details',
          label: 'TestERC Details',
          path: '/irc/123/irc-details',
          isAllowed: true,
        }),
      ]),
    );
  });

  it('returns permission from fetched data for non-admin role', () => {
    const permissionData = {
      data: {
        data: {
          results: [
            {
              role: 'member',
              summary: false,
              details: true,
              research_profile: false,
              membership: true,
              documents: false,
              physical_visit: true,
            },
          ],
        },
      },
    };
    mockedUseFetch.mockReturnValue(permissionData);
    mockedUsePlatformSettings.mockReturnValue({
      settings: { erc_name: 'MyIRC' },
    });

    const { result } = renderHook(() =>
      useIrcTabs({ id: '456', role: 'member' }),
    );

    expect(result.current.permission).toEqual(
      permissionData.data.data.results[0],
    );

    expect(
      result.current.tabs.find((tab) => tab.id === 'details')?.isAllowed,
    ).toBe(true);
    expect(
      result.current.tabs.find((tab) => tab.id === 'summary')?.isAllowed,
    ).toBe(false);
    expect(
      result.current.tabs.find((tab) => tab.id === 'membership')?.isAllowed,
    ).toBe(true);
  });

  it('returns undefined permission if role not found', () => {
    mockedUseFetch.mockReturnValue({
      data: {
        data: {
          results: [],
        },
      },
    });
    mockedUsePlatformSettings.mockReturnValue({
      settings: { erc_name: 'NoIRC' },
    });

    const { result } = renderHook(() =>
      useIrcTabs({ id: '789', role: 'unknown' }),
    );

    expect(result.current.permission).toBeUndefined();

    expect(
      result.current.tabs.every((tab) => tab.isAllowed === undefined),
    ).toBe(true);
  });
});
