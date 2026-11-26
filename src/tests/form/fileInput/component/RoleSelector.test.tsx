import MultiSelectWithCheckbox from '@components/MultiSelectWithCheckbox';
import RoleSelector from '@components/Table/roleSelector';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi, type Mock } from 'vitest';

// Mock the MultiSelectWithCheckbox component
vi.mock('@components/MultiSelectWithCheckbox', () => ({
  default: vi.fn(({ data, value, onChange, placeholder, rightSection }) => (
    <div>
      <button onClick={() => onChange(['admin'])} data-testid="mock-select">
        {placeholder}
        {rightSection}
      </button>
      <div data-testid="mock-value">{JSON.stringify(value)}</div>
      <div data-testid="mock-data">{JSON.stringify(data)}</div>
    </div>
  )),
}));

// Mock the IconChevronDown component
vi.mock('@tabler/icons-react', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@tabler/icons-react')>()),
  IconChevronDown: vi.fn(() => <svg data-testid="mock-chevron" />),
}));

describe('RoleSelector component', () => {
  const mockSetFilters = vi.fn();

  const defaultProps = {
    filters: {},
    setFilters: mockSetFilters,
  };

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('renders correctly with default props', () => {
    render(<RoleSelector {...defaultProps} />);

    // Check placeholder is rendered
    expect(screen.getByText('Role')).toBeInTheDocument();

    // Check chevron icon is rendered
    expect(screen.getByTestId('mock-chevron')).toBeInTheDocument();

    // Check initial value is empty array
    expect(screen.getByTestId('mock-value').textContent).toBe('[]');
  });

  it('passes correct data to MultiSelectWithCheckbox', () => {
    render(<RoleSelector {...defaultProps} />);

    const expectedData = [
      { label: 'Admin', value: 'admin' },
      { label: 'Chairperson', value: 'chairman' },
      { label: 'Member', value: 'member' },
      { label: 'Secretary', value: 'secretary' },
      { label: 'Secretary & Admin', value: 'secretary_admin' },
    ];

    expect(screen.getByTestId('mock-data').textContent).toBe(
      JSON.stringify(expectedData),
    );
  });

  it('handles initial role filter correctly', () => {
    const props = {
      ...defaultProps,
      filters: { role: 'admin,member' },
    };

    render(<RoleSelector {...props} />);

    expect(screen.getByTestId('mock-value').textContent).toBe(
      JSON.stringify(['admin', 'member']),
    );
  });

  it('calls setFilters with joined string when selection changes', () => {
    render(<RoleSelector {...defaultProps} />);

    const selectButton = screen.getByTestId('mock-select');
    fireEvent.click(selectButton);

    expect(mockSetFilters).toHaveBeenCalledWith({ role: 'admin' });
  });

  it('handles empty selection correctly', () => {
    // Modify the mock to return empty array
    (MultiSelectWithCheckbox as unknown as Mock).mockImplementation(
      ({ onChange }) => (
        <button onClick={() => onChange([])} data-testid="mock-select">
          Select
        </button>
      ),
    );

    render(<RoleSelector {...defaultProps} />);

    const selectButton = screen.getByTestId('mock-select');
    fireEvent.click(selectButton);

    expect(mockSetFilters).toHaveBeenCalledWith({ role: '' });
  });

  it('passes correct props to MultiSelectWithCheckbox', () => {
    render(<RoleSelector {...defaultProps} />);

    expect(MultiSelectWithCheckbox).toHaveBeenCalledWith(
      expect.objectContaining({
        size: 'sm',
        placeholder: 'Role',
        checkboxProps: {
          color: 'blue.5',
        },
      }),
      expect.anything(),
    );
  });
});
