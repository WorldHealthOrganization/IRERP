import { ListProtocolTableHeader } from '@pages/auth/assignedProtocols';
import { formatDateToApi } from '@utils/date.utils';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TestProvider } from '@/tests/component/TestProvider';
import { ASSIGNED_PROTOCOL_STATUS } from '@/constants/protocols';

const lastDatePickerProps: { current: Record<string, unknown> } = {
  current: {},
};

vi.mock('@hooks/useFetch', () => ({
  default: () => ({ data: { data: { count: 0 } } }),
}));

vi.mock('@components/MultiSelectWithCheckbox', () => ({
  default: () => <div data-testid="multiselect-stub" />,
}));

vi.mock('@mantine/core', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@mantine/core')>();
  return {
    ...actual,
    Autocomplete: () => <div data-testid="autocomplete-stub" />,
  };
});

vi.mock('@mantine/dates', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@mantine/dates')>();
  return {
    ...actual,
    DatePickerInput: (props: Record<string, unknown>) => {
      lastDatePickerProps.current = props;
      return <div data-testid="date-picker-stub" />;
    },
  };
});

const LocationProbe = () => {
  const location = useLocation();
  return <span data-testid="location-search">{location.search}</span>;
};

const getSearch = () => screen.getByTestId('location-search').textContent ?? '';

const triggerDateChange = (value: [Date | null, Date | null]) => {
  const onChange = lastDatePickerProps.current.onChange as (
    value: [Date | null, Date | null],
  ) => void;
  act(() => {
    onChange(value);
  });
};

const getDatePickerValue = () =>
  lastDatePickerProps.current.value as [Date | null, Date | null];

describe('Assigned Protocols date range filter', () => {
  beforeEach(() => {
    lastDatePickerProps.current = {};
  });

  it(
    'selecting a range updates submission_from_date/submission_to_date and clear filters resets them',
    { timeout: 30000 },
    async () => {
      render(
        <TestProvider>
          <MemoryRouter
            initialEntries={['/assigned-protocols?status=assigned_in_progress']}
          >
            <ListProtocolTableHeader
              defaultQuery={{ status: ASSIGNED_PROTOCOL_STATUS.IN_PROGRESS }}
            />
            <LocationProbe />
          </MemoryRouter>
        </TestProvider>,
      );

      await screen.findByTestId('date-picker-stub');
      expect(getDatePickerValue()).toEqual([null, null]);

      triggerDateChange([new Date('2026-01-01'), new Date('2026-02-01')]);

      await waitFor(() => {
        expect(getSearch()).toContain('submission_from_date=2026-01-01');
        expect(getSearch()).toContain('submission_to_date=2026-02-01');
      });
      expect(formatDateToApi(getDatePickerValue()[0])).toBe('2026-01-01');
      expect(formatDateToApi(getDatePickerValue()[1])).toBe('2026-02-01');

      triggerDateChange([null, null]);
      await waitFor(() => {
        expect(getSearch()).not.toContain('submission_from_date');
        expect(getSearch()).not.toContain('submission_to_date');
      });

      triggerDateChange([new Date('2026-03-01'), new Date('2026-03-31')]);
      const clearButton = await screen.findByRole('button', {
        name: /clear filters/i,
      });
      await waitFor(() => {
        expect(getSearch()).toContain('submission_from_date=2026-03-01');
      });

      fireEvent.click(clearButton);

      await waitFor(() => {
        expect(getSearch()).not.toContain('submission_from_date');
        expect(getSearch()).not.toContain('submission_to_date');
      });
      expect(getSearch()).toContain('status=assigned_in_progress');
    },
  );
});
