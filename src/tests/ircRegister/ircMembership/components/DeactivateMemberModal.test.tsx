import { IRCMember } from '@/validations/irc.validation';
import useFetch from '@hooks/useFetch';
import { MantineProvider } from '@mantine/core';
import { useSessionStorage } from '@mantine/hooks';
import { modals } from '@mantine/modals';
import DeactivateMemberModal from '@pages/auth/ircReview/ircMembership/components/deactivateMemberModal';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { vi, type Mock } from 'vitest';

// Mock dependencies
vi.mock('@hooks/useFetch');
vi.mock('@mantine/modals');
vi.mock('@mantine/hooks');
vi.mock('@libs/queryClient', () => ({
  default: {
    invalidateQueries: vi.fn(),
    refetchQueries: vi.fn(),
  },
}));

const queryClient = new QueryClient();

const mockMember = {
  id: '1',
  profile: {
    first_name: 'John',
    middle_name: 'Doe',
    last_name: 'Smith',
    email: 'john.doe@example.com',
  },
  role: 'MEMBER',
  status: 'ACTIVE',
} as unknown as IRCMember;

describe('DeactivateMemberModal', () => {
  beforeEach(() => {
    // Mock useSessionStorage
    (useSessionStorage as Mock).mockReturnValue(['irc-id', vi.fn()]);

    // Mock useFetch
    (useFetch as Mock).mockReturnValue({
      mutate: vi.fn(),
      isLoading: false,
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  const renderComponent = (props = {}) => {
    return render(
      <MantineProvider>
        <QueryClientProvider client={queryClient}>
          <DeactivateMemberModal
            member={mockMember}
            onSuccess={vi.fn()}
            refetchValidation={vi.fn()}
            {...props}
          />
        </QueryClientProvider>
      </MantineProvider>,
    );
  };

  it('should render the modal with member information', () => {
    renderComponent();

    expect(screen.getByTestId('modal-header')).toHaveTextContent(
      'Deactivate Member',
    );
    // Verify member name is rendered correctly
    expect(screen.getByText('John Doe Smith')).toBeInTheDocument();
    expect(
      screen.getByText(/will be deactivated and lose access to this IRC/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/No data will be lost/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Are you sure you want to proceed/i),
    ).toBeInTheDocument();
  });

  it('should render the form with required reason field', () => {
    renderComponent();

    const reasonTextarea = screen.getByTestId('deactivation-reason');
    expect(reasonTextarea).toBeInTheDocument();
    expect(reasonTextarea).toBeRequired();
  });

  it('should show validation error when reason is empty', async () => {
    renderComponent();

    const submitButton = screen.getByRole('button', {
      name: /Deactivate Member/i,
    });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(
        screen.getByText(/Please provide a reason for deactivation/i),
      ).toBeInTheDocument();
    });
  });

  it('should call deactivate API when form is submitted with valid data', async () => {
    const mutateMock = vi.fn();
    (useFetch as Mock).mockReturnValue({
      mutate: mutateMock,
      isLoading: false,
    });

    renderComponent();

    // Use test ID instead of label text
    const reasonTextarea = screen.getByTestId('deactivation-reason');
    const submitButton = screen.getByRole('button', {
      name: /Deactivate Member/i,
    });

    fireEvent.change(reasonTextarea, { target: { value: 'User is inactive' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mutateMock).toHaveBeenCalledWith({ reason: 'User is inactive' });
    });
  });

  it('should close modal when cancel button is clicked', () => {
    renderComponent();

    const cancelButton = screen.getByRole('button', {
      name: /Cancel & Keep Member Active/i,
    });
    fireEvent.click(cancelButton);

    expect(modals.close).toHaveBeenCalledWith('membershipDeactivateModal');
  });

  // Optional additional test for test ID approach
  it('should close modal when X icon is clicked (test ID fallback)', () => {
    renderComponent();

    const closeButton = screen.getByTestId('close-modal-button');
    fireEvent.click(closeButton);

    expect(modals.close).toHaveBeenCalledWith('membershipDeactivateModal');
  });

  it('should handle member without middle name', () => {
    const memberWithoutMiddleName = {
      ...mockMember,
      profile: {
        ...mockMember.profile,
        middle_name: undefined,
      },
    };

    renderComponent({ member: memberWithoutMiddleName });

    expect(screen.getByText('John Smith')).toBeInTheDocument();
  });
});
