import { TestProvider } from '@/tests/component/TestProvider';
import AllProtocolTableFilters from '@pages/auth/protocols/components/protocolTableFilters';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import type { ComponentProps } from 'react';

// Stub out Mantine combobox-based controls: mounting them in jsdom spins the
// event loop (known jsdom/Mantine v7 issue), which would hang this test.
// The Clear Filters logic under test only depends on the URL/router, which the
// real useFilter + MemoryRouter below exercise end to end.
vi.mock('@mantine/dates', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@mantine/dates')>();
  return {
    ...actual,
    DatePickerInput: () => <div data-testid="date-picker-stub" />,
  };
});

vi.mock('@components/Form/Elements', () => ({
  __esModule: true,
  default: () => <div data-testid="form-elements-stub" />,
}));

const LocationProbe = () => {
  const location = useLocation();
  return <span data-testid="location-search">{location.search}</span>;
};

const getSearch = () => screen.getByTestId('location-search').textContent ?? '';

describe('Protocol table Clear Filters (PI reset)', () => {
  it(
    'superadmin clear button resets pi along with the other filters',
    { timeout: 30000 },
    async () => {
      render(
        <TestProvider>
          <MemoryRouter
            initialEntries={[
              '/protocols/all?pi=John&review_type=exemption&status=all',
            ]}
          >
            <AllProtocolTableFilters
              defaultQuery={
                {
                  status: 'all',
                  stage: '',
                  tab: '',
                  submission_type: '',
                } as ComponentProps<
                  typeof AllProtocolTableFilters
                >['defaultQuery']
              }
            />
            <LocationProbe />
          </MemoryRouter>
        </TestProvider>,
      );

      const clearButton = await screen.findByRole('button', {
        name: /clear filters/i,
      });
      expect(getSearch()).toContain('pi=John');
      expect(getSearch()).toContain('review_type=exemption');

      fireEvent.click(clearButton);

      await waitFor(() => {
        expect(getSearch()).not.toContain('pi=');
        expect(getSearch()).not.toContain('review_type=');
      });
      expect(getSearch()).toContain('status=all');
    },
  );
});
