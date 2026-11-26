import useFetch from '@hooks/useFetch';
import AllIRCs from '@pages/auth/ircs';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TestProvider } from '../component/TestProvider';

global.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

const hoisted = vi.hoisted(() => ({
  currentFilters: { status: 'all' } as Record<string, unknown>,
}));

const mockUseFetch = useFetch as unknown as ReturnType<typeof vi.fn>;

vi.mock('@mantine/core', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@mantine/core')>();

  // Faithful re-implementation of Mantine's useUncontrolled: when the `value`
  // prop is `undefined` the component keeps internal state (started from the
  // first keystroke), which is exactly what left the stale text after clearing.
  const UncontrolledAutocomplete = (props: Record<string, unknown>) => {
    const [internal, setInternal] = useState('');
    const isControlled = props.value !== undefined;
    const text = isControlled ? (props.value as string) : internal;
    return (
      <input
        data-testid="autocomplete-stub"
        aria-label="search"
        value={text}
        onChange={(event) => {
          const value = event.target.value;
          (props.onChange as ((value: string) => void) | undefined)?.(value);
          if (!isControlled) setInternal(value);
        }}
      />
    );
  };

  return {
    ...actual,
    Autocomplete: UncontrolledAutocomplete,
  };
});

vi.mock('@hooks/useFetch', () => ({
  default: vi.fn(),
}));
vi.mock('@hooks/useFilter', () => ({
  __esModule: true,
  default: vi.fn(() => ({
    filters: hoisted.currentFilters,
    setFilters: (patch: Record<string, unknown>) => {
      Object.assign(hoisted.currentFilters, patch);
      for (const key of Object.keys(hoisted.currentFilters)) {
        const value = hoisted.currentFilters[key];
        if (value === '' || value == null) {
          delete hoisted.currentFilters[key];
        }
      }
    },
  })),
}));
vi.mock('@hooks/useAppSettings', () => ({
  usePlatformSettings: vi.fn(() => ({ settings: { erc_name: 'TestIRC' } })),
}));
vi.mock('@components/Translation', () => ({
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

describe('IRCs search clear filters resets the input', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    hoisted.currentFilters = { status: 'all' };
    mockUseFetch.mockImplementation(() => ({
      isLoading: false,
      data: { data: { results: [], count: 0 } },
    }));
  });

  it(
    'clears the typed search text from the input when filters are reset',
    { timeout: 30000 },
    async () => {
      render(
        <TestProvider>
          <MemoryRouter initialEntries={['/ircs']}>
            <AllIRCs />
          </MemoryRouter>
        </TestProvider>,
      );

      const searchInput = screen.getByTestId('autocomplete-stub');
      fireEvent.change(searchInput, {
        target: { value: 'OldIRCSearch' },
      });

      expect(searchInput).toHaveValue('OldIRCSearch');

      const clearButton = await screen.findByRole('button', {
        name: /clear filters/i,
      });

      fireEvent.click(clearButton);

      await waitFor(() => {
        expect(searchInput).toHaveValue('');
      });
      expect(hoisted.currentFilters.query).toBeUndefined();
    },
  );
});
