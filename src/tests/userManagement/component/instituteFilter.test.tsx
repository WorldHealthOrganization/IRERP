beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

import { TestProvider } from '@/tests/component/TestProvider';
import InstituteFilters from '@pages/auth/settings/userManagement/components/instituteFilter';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { vi } from 'vitest';

// Mock Mantine hooks
vi.mock('@mantine/hooks', async () => {
  const actual =
    await vi.importActual<typeof import('@mantine/hooks')>('@mantine/hooks');
  return {
    ...actual,
    useDebouncedValue: (val: string) => [val], // Return value immediately for testing
  };
});

// Mock useFetch
vi.mock('@hooks/useFetch', () => ({
  __esModule: true,
  default: () => ({
    isLoading: false,
    data: {
      data: {
        results: [
          { id: '1', name: 'Tribhuvan University' },
          { id: '2', name: 'Pokhara University' },
        ],
      },
    },
  }),
}));

describe('InstituteFilters Component', () => {
  it('renders the Autocomplete and shows suggestions', async () => {
    const setFilters = vi.fn();

    render(
      <TestProvider>
        <InstituteFilters setFilters={setFilters} />
      </TestProvider>,
    );

    const input = screen.getByPlaceholderText(/search for institutes/i);
    expect(input).toBeInTheDocument();

    // Simulate typing
    fireEvent.change(input, { target: { value: 'Pokhara' } });

    await waitFor(() => {
      expect(screen.getByText('Pokhara University')).toBeInTheDocument();
    });

    // Simulate selecting a suggestion
    fireEvent.click(screen.getByText('Pokhara University'));

    expect(setFilters).toHaveBeenCalledWith(
      expect.any(Function), // because it's a functional update
    );

    // Call functional update to assert actual value
    const mockPrev = { institutions: [] };
    const updateFn = setFilters.mock.calls[0][0];
    const updated = updateFn(mockPrev);

    expect(updated).toEqual({ institutions: ['2'] });
  });

  it('does not call setFilters if ID is not found', async () => {
    const setFilters = vi.fn();

    render(
      <TestProvider>
        <InstituteFilters setFilters={setFilters} />
      </TestProvider>,
    );

    const input = screen.getByPlaceholderText(/search for institutes/i);
    fireEvent.change(input, { target: { value: 'Unknown University' } });

    await waitFor(() => {
      expect(screen.queryByText('Unknown University')).not.toBeInTheDocument();
    });

    expect(setFilters).not.toHaveBeenCalled();
  });
});
