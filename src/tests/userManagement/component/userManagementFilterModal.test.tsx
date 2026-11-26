import { TestProvider } from '@/tests/component/TestProvider';
import UserManagementFilterModal from '@pages/auth/settings/userManagement/components/userManagementFilterModal';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { vi } from 'vitest';

// Mock useFetch to return controlled data
vi.mock('@hooks/useFetch', () => ({
  __esModule: true,
  default: vi.fn(() => ({
    data: {
      data: {
        results: [
          { id: 1, name: 'Mock Item 1', label: 'Mock Label 1' },
          { id: 2, name: 'Mock Item 2', label: 'Mock Label 2' },
        ],
      },
    },
  })),
}));

// Mock FormElements component (simplified)
vi.mock('@components/Form/Elements', () => ({
  __esModule: true,
  default: (props: {
    id: string;
    label?: string;
    children?: React.ReactNode;
    type?: string;
    value?: string;
    onChange?: (value: string) => void;
    checked?: boolean;
  }) => {
    return (
      <div data-testid={`form-element-${props.id}`}>
        {props.label && <label>{props.label}</label>}
        {props.children}
        <input
          data-testid={`input-${props.id}`}
          type={props.type === 'radiogroup' ? 'radio' : 'text'}
          value={props.value}
          onChange={(e) => props.onChange?.(e.target.value)}
          checked={props.checked}
          placeholder={props.label || props.id}
        />
      </div>
    );
  },
}));

describe('UserManagementFilterModal', () => {
  const closeDrawerMock = vi.fn();
  const setFiltersMock = vi.fn();

  beforeEach(() => {
    closeDrawerMock.mockReset();
    setFiltersMock.mockReset();
  });

  it('renders filter modal with expected UI elements', async () => {
    render(
      <TestProvider>
        <UserManagementFilterModal
          closeDrawer={closeDrawerMock}
          filters={{}}
          setFilters={setFiltersMock}
        />
      </TestProvider>,
    );

    // Check header text
    expect(screen.getByText('Filters')).toBeInTheDocument();

    // Since your close button has no aria-label, find it by role and then filter the right one:
    // (Assuming it's the only ActionIcon with role=button and svg child IconX)
    const buttons = screen.getAllByRole('button');
    // Pick the one that contains the SVG IconX element
    const closeButton = buttons.find(
      (btn) =>
        btn.querySelector('svg')?.getAttribute('data-icon') === 'IconX' ||
        btn.querySelector('svg') !== null, // fallback if no data-icon attr
    );
    expect(closeButton).toBeDefined();

    // Click close button calls closeDrawer
    if (closeButton) fireEvent.click(closeButton);
    expect(closeDrawerMock).toHaveBeenCalledTimes(1);

    // Check Platform Role radios by label text
    expect(screen.getByLabelText('Super Admin')).toBeInTheDocument();
    expect(screen.getByLabelText('User')).toBeInTheDocument();

    // Check Institutions multi-select label
    expect(screen.getByText('Institutions')).toBeInTheDocument();

    // Check Technical Expertise multi-select label
    expect(screen.getByText('Technical Expertise')).toBeInTheDocument();

    // Check Trainings multi-select label
    expect(screen.getByText('Trainings')).toBeInTheDocument();

    // Check Clear button and clicking it resets filters
    const clearButton = screen.getByRole('button', { name: /clear/i });
    expect(clearButton).toBeInTheDocument();

    fireEvent.click(clearButton);
    await waitFor(() => {
      expect(setFiltersMock).toHaveBeenCalledWith(
        expect.objectContaining({
          platform_role: '',
          status: '',
          institutions: [],
          irc_role: [],
          technical_expertise: [],
          training: [],
        }),
      );
    });

    // Check Apply Filters button
    const applyButton = screen.getByRole('button', { name: /apply filters/i });
    expect(applyButton).toBeInTheDocument();

    // Clicking Apply calls setFilters and closeDrawer
    fireEvent.click(applyButton);
    expect(setFiltersMock).toHaveBeenCalled();
    expect(closeDrawerMock).toHaveBeenCalledTimes(2); // once on close button, once here
  });
});
