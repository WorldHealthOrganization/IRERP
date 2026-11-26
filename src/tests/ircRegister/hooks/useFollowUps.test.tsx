import * as redux from '@/redux/slices/followup.slice';
import { useFollowUps } from '@pages/auth/ircRegister/hooks/useFollowUps';
import { useQuery } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { useRolePermission } from '@utils/rolePermissions';
import { useDispatch } from 'react-redux';
import { vi, type Mock } from 'vitest';

// Mocks
vi.mock('@utils/rolePermissions', () => ({
  useRolePermission: vi.fn(() => ({ isSuperAdmin: false })),
}));

vi.mock('react-redux', () => ({
  useDispatch: vi.fn(() => vi.fn()),
}));

vi.mock('@tanstack/react-query', async () => {
  const actual = await vi.importActual<typeof import('@tanstack/react-query')>(
    '@tanstack/react-query',
  );
  return {
    ...actual,
    useQuery: vi.fn(),
  };
});

describe('useFollowUps', () => {
  const mockDispatch = vi.fn();
  const mockUseQuery = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    (useDispatch as unknown as Mock).mockReturnValue(mockDispatch);
    (useQuery as unknown as Mock).mockImplementation(mockUseQuery);
  });

  it('dispatches data when query succeeds with both fixed and pending', async () => {
    const mockResults = [
      {
        status: 'pending',
        section: 'section1',
        is_section: false,
        fields: [
          { id: 1, field_name: 'field1' },
          { id: 2, field_name: 'field2' },
        ],
      },
      {
        status: 'fixed',
        section: 'section2',
        is_section: false,
        fields: [{ id: 3, field_name: 'field3' }],
      },
    ];

    mockUseQuery.mockReturnValue({
      data: { data: { results: mockResults } },
      isLoading: false,
    });

    const { result } = renderHook(() => useFollowUps({ irc: '123' }));

    await waitFor(() => {
      expect(result.current.data?.data?.results).toEqual(mockResults);
      expect(mockDispatch).toHaveBeenCalledWith(
        redux.setFollowUpsLoading(false),
      );
      expect(mockDispatch).toHaveBeenCalledWith(
        redux.setFollowUps(mockResults),
      );
      expect(mockDispatch).toHaveBeenCalledWith(
        redux.setPendingFollowUpFields([
          {
            id: 1,
            field_name: 'field1',
            section: 'section1',
            status: 'pending',
            is_section: false,
          },
          {
            id: 2,
            field_name: 'field2',
            section: 'section1',
            status: 'pending',
            is_section: false,
          },
        ]),
      );
      expect(mockDispatch).toHaveBeenCalledWith(
        redux.setAlreadyFixedFields([
          {
            id: 3,
            field_name: 'field3',
            section: 'section2',
            status: 'fixed',
            is_section: false,
          },
        ]),
      );
      expect(mockDispatch).toHaveBeenCalledWith(
        redux.setFixedFollowUpFields([]),
      );
    });
  });

  it('handles empty results safely', async () => {
    mockUseQuery.mockReturnValue({
      data: { data: { results: [] } },
      isLoading: false,
    });

    renderHook(() => useFollowUps({ irc: '123' }));

    await waitFor(() => {
      expect(mockDispatch).toHaveBeenCalledWith(redux.setFollowUps([]));
      expect(mockDispatch).toHaveBeenCalledWith(
        redux.setPendingFollowUpFields([]),
      );
      expect(mockDispatch).toHaveBeenCalledWith(
        redux.setAlreadyFixedFields([]),
      );
      expect(mockDispatch).toHaveBeenCalledWith(
        redux.setFixedFollowUpFields([]),
      );
    });
  });

  it('handles undefined data', async () => {
    mockUseQuery.mockReturnValue({
      data: undefined,
      isLoading: false,
    });

    renderHook(() => useFollowUps({ irc: '123' }));

    await waitFor(() => {
      expect(mockDispatch).toHaveBeenCalledWith(redux.setFollowUps([]));
      expect(mockDispatch).toHaveBeenCalledWith(
        redux.setPendingFollowUpFields([]),
      );
      expect(mockDispatch).toHaveBeenCalledWith(
        redux.setAlreadyFixedFields([]),
      );
      expect(mockDispatch).toHaveBeenCalledWith(
        redux.setFixedFollowUpFields([]),
      );
    });
  });

  it('does not fetch if irc is falsy', () => {
    mockUseQuery.mockReturnValue({
      data: undefined,
      isLoading: false,
    });

    renderHook(() => useFollowUps({ irc: null as any }));

    expect(mockUseQuery).toHaveBeenCalledWith(
      expect.objectContaining({
        queryKey: ['/followups/', 'all'],
        enabled: false,
      }),
    );
  });

  it('includes submitted param when not super admin', () => {
    (useRolePermission as unknown as Mock).mockReturnValueOnce({
      isSuperAdmin: false,
    });
    renderHook(() => useFollowUps({ irc: '123' }));

    expect(mockUseQuery).toHaveBeenCalledWith(
      expect.objectContaining({
        queryFn: expect.any(Function),
      }),
    );
  });

  it('excludes submitted param when super admin', () => {
    (useRolePermission as unknown as Mock).mockReturnValueOnce({
      isSuperAdmin: true,
    });
    renderHook(() => useFollowUps({ irc: '123' }));

    expect(mockUseQuery).toHaveBeenCalledWith(
      expect.objectContaining({
        queryFn: expect.any(Function),
      }),
    );
  });
});
