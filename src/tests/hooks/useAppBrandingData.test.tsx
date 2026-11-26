import { fetchBrandingData } from '@/redux/slices/branding.slice';
import { useAppBrandingData } from '@hooks/useAppBrandingData';
import { notifications } from '@mantine/notifications';
import { act, renderHook } from '@testing-library/react';
import * as reactRedux from 'react-redux';
import { vi, type Mock } from 'vitest';

// Mock notifications
vi.mock('@mantine/notifications', () => ({
  notifications: {
    show: vi.fn(),
  },
}));
// Mock the fetchBrandingData action
vi.mock('@/redux/slices/branding.slice', () => ({
  fetchBrandingData: vi.fn(),
}));
// Mock react-redux
vi.mock('react-redux', () => ({
  useSelector: vi.fn(),
  useDispatch: vi.fn(),
}));

describe('useAppBrandingData', () => {
  const mockDispatch = vi.fn();
  const mockUseSelector = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    (reactRedux.useDispatch as unknown as Mock).mockReturnValue(mockDispatch);
    (reactRedux.useSelector as unknown as Mock).mockImplementation(
      mockUseSelector,
    );
  });

  const mockBrandingState = (state: any) => {
    mockUseSelector.mockImplementation((selector) =>
      selector({
        branding: state,
      }),
    );
  };

  it('should return initial state with data', () => {
    mockBrandingState({
      brandingData: { id: 1, name: 'Test Brand' },
      loading: false,
      error: null,
    });

    const { result } = renderHook(() => useAppBrandingData());

    expect(result.current).toEqual({
      brandingData: { id: 1, name: 'Test Brand' },
      isLoading: false,
      error: null,
      refresh: expect.any(Function),
    });
  });

  it('should not fetch if data exists', async () => {
    mockBrandingState({
      brandingData: { id: 1, name: 'Test Brand' },
      loading: false,
      error: null,
    });

    renderHook(() => useAppBrandingData());

    expect(mockDispatch).not.toHaveBeenCalled();
  });

  it('should fetch data if no data exists', async () => {
    mockBrandingState({
      brandingData: null,
      loading: false,
      error: null,
    });

    // Create a mock action
    const mockAction = {
      type: 'branding/fetchBrandingData/pending',
      payload: { group_name: 'branding' },
    };

    // Mock the action creator to return our mock action
    (fetchBrandingData as unknown as Mock).mockReturnValue(mockAction);

    // Mock the dispatch to return a promise with unwrap
    mockDispatch.mockReturnValue({
      unwrap: vi.fn().mockResolvedValue({}),
    });

    await act(async () => {
      renderHook(() => useAppBrandingData());
    });

    // Verify the action creator was called with correct arguments
    expect(fetchBrandingData).toHaveBeenCalledWith({ group_name: 'branding' });

    // Verify dispatch was called with our mock action
    expect(mockDispatch).toHaveBeenCalledWith(mockAction);
  });

  it('should handle successful fetch', async () => {
    mockBrandingState({
      brandingData: null,
      loading: false,
      error: null,
    });

    mockDispatch.mockReturnValue({
      unwrap: vi.fn().mockResolvedValue({ id: 1, name: 'Test Brand' }),
    });

    const { result } = renderHook(() => useAppBrandingData());

    await act(async () => {
      await result.current.refresh();
    });

    expect(mockDispatch).toHaveBeenCalledTimes(2); // initial + refresh
    expect(notifications.show).not.toHaveBeenCalled();
  });

  it('should handle retryable network error', async () => {
    mockBrandingState({
      brandingData: null,
      loading: false,
      error: null,
    });

    // Mock the action creator
    const mockAction = { type: 'branding/fetchBrandingData/pending' };
    (fetchBrandingData as unknown as Mock).mockReturnValue(mockAction);

    const networkError = new Error('Network error');
    mockDispatch.mockReturnValue({
      unwrap: vi.fn().mockRejectedValue(networkError),
    });

    const { result } = renderHook(() => useAppBrandingData());

    await act(async () => {
      await result.current.refresh();
    });

    // Verify the action was called with correct arguments
    expect(fetchBrandingData).toHaveBeenCalledWith({ group_name: 'branding' });
  });

  it('should handle non-retryable server error', async () => {
    mockBrandingState({
      brandingData: null,
      loading: false,
      error: null,
    });

    const serverError = {
      response: {
        status: 500,
        data: { error: 'Internal server error' },
      },
    };
    mockDispatch.mockReturnValue({
      unwrap: vi.fn().mockRejectedValue(serverError),
    });

    const { result } = renderHook(() => useAppBrandingData());

    await act(async () => {
      await result.current.refresh();
    });

    expect(notifications.show).toHaveBeenCalledWith({
      title: 'Error!',
      color: 'red',
      message: 'Server error (500). Please try again later or contact support.',
      autoClose: false,
    });
  });

  it('should allow manual refresh after non-retryable error', async () => {
    mockBrandingState({
      brandingData: null,
      loading: false,
      error: null,
    });

    const serverError = {
      response: {
        status: 500,
        data: { error: 'Internal server error' },
      },
    };
    mockDispatch.mockReturnValue({
      unwrap: vi.fn().mockRejectedValue(serverError),
    });

    const { result } = renderHook(() => useAppBrandingData());

    // First attempt fails
    await act(async () => {
      await result.current.refresh();
    });

    // Clear mocks
    mockDispatch.mockClear();
    vi.mocked(notifications.show).mockClear();

    // Manual refresh should work
    mockDispatch.mockReturnValue({
      unwrap: vi.fn().mockResolvedValue({ id: 1, name: 'Test Brand' }),
    });

    await act(async () => {
      await result.current.refresh();
    });

    expect(mockDispatch).toHaveBeenCalledTimes(1);
    expect(notifications.show).not.toHaveBeenCalled();
  });

  it('should not fetch when loading', async () => {
    mockBrandingState({
      brandingData: null,
      loading: true,
      error: null,
    });

    renderHook(() => useAppBrandingData());

    expect(mockDispatch).not.toHaveBeenCalled();
  });
});
