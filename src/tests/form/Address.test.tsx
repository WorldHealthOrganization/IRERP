// src/tests/form/Address.test.tsx
import Address from '@components/Form/Address';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi, type Mock } from 'vitest';
import { TestProvider } from '../component/TestProvider';

// Mock stringUtils
vi.mock('@utils/stringUtils', () => ({
  kebabToSnakeCase: (str: string) => str.replace(/-/g, '_'),
}));

// Mock useTranslation
vi.mock('@hooks/useTranslation', () => ({
  __esModule: true,
  default: () => ({ t: (key: string) => key }),
}));

// Mock useFetch
vi.mock('@hooks/useFetch', () => ({
  __esModule: true,
  default: vi.fn(),
}));

import useFetch from '@hooks/useFetch';

// Mock ResizeObserver for Combobox/ScrollArea
beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

// Mock data
const mockCountries = {
  data: {
    data: {
      results: [
        { id: '1', name: 'Nepal' },
        { id: '2', name: 'India' },
      ],
    },
  },
};

// Helper to render component
const renderComponent = (
  props: Partial<React.ComponentProps<typeof Address>> = {},
) =>
  render(
    <MemoryRouter>
      <TestProvider>
        <Address
          id="test-address"
          label="Test Address"
          addrType="country"
          {...props}
        />
      </TestProvider>
    </MemoryRouter>,
  );

describe('Address Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('renders disabled state input if countryId is missing', () => {
    renderComponent({ addrType: 'state' });

    const input = screen.getByPlaceholderText(/Please select country first/i);
    expect(input).toBeInTheDocument();
    expect(input).toBeDisabled();
  });

  test('renders disabled city input if stateId is missing', () => {
    renderComponent({ addrType: 'city', countryId: '1' });

    const input = screen.getByPlaceholderText(/Please select state first/i);
    expect(input).toBeInTheDocument();
    expect(input).toBeDisabled();
  });

  test('renders country select with options', () => {
    (useFetch as Mock).mockReturnValue(mockCountries);

    renderComponent({ addrType: 'country' });

    const input = screen.getByPlaceholderText(/Select country/i);
    expect(input).toBeInTheDocument();
    expect(input).not.toBeDisabled();

    // Open the dropdown
    fireEvent.focus(input);
    fireEvent.mouseDown(input);

    // Check options
    expect(
      screen.getByText((content) => content.includes('Nepal')),
    ).toBeInTheDocument();
    expect(
      screen.getByText((content) => content.includes('India')),
    ).toBeInTheDocument();
  });
});
