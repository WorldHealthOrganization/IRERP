import { TestProvider } from '@/tests/component/TestProvider';
import theme from '@/theme';
import { usePlatformSettings } from '@hooks/useAppSettings';
import useFetch from '@hooks/useFetch';
import useIrc from '@hooks/useIrc';
import queryClient from '@libs/queryClient';
import { MantineProvider } from '@mantine/core';
import { modals } from '@mantine/modals';
import FollowUpModal from '@pages/auth/ircReview/FollowUpModal';
import useFollowUpHook from '@pages/auth/ircReview/utils/useFollowUpHook';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useRolePermission } from '@utils/rolePermissions';
import { useParams } from 'react-router-dom';
import { vi, type Mock } from 'vitest';

// Mock dependencies
vi.mock('react-router-dom');
vi.mock('@mantine/modals');
vi.mock('@utils/rolePermissions');
vi.mock('@hooks/useAppSettings');
vi.mock('@hooks/useIrc');
vi.mock('@pages/auth/ircReview/utils/useFollowUpHook');
vi.mock('@libs/queryClient');

// Properly mock useFetch with all required properties
vi.mock('@hooks/useFetch', () => ({
  default: vi.fn(() => ({
    data: undefined,
    error: null,
    isLoading: false,
    isSuccess: false,
    mutate: vi.fn(),
    variables: undefined,
  })),
}));

const mockUseParams = useParams as unknown as Mock;
const mockUseRolePermission = useRolePermission as unknown as Mock;
const mockUsePlatformSettings = usePlatformSettings as unknown as Mock;
const mockUseIrc = useIrc as unknown as Mock;
const mockUseFollowUpHook = useFollowUpHook as unknown as Mock;
const mockUseFetch = useFetch as unknown as Mock;

describe('FollowUpModal', () => {
  const defaultProps = {
    fieldId: 1,
    fieldTitle: 'Test Field',
    fieldName: 'test_field',
    fieldGroup: 'institutional-profile' as const,
    value: { test_field: 'test value' },
    isSection: false,
  };

  beforeEach(() => {
    vi.clearAllMocks();

    // Reset all mocks to their default implementations
    mockUseParams.mockReturnValue({ id: '123' });
    mockUseRolePermission.mockReturnValue({
      role: 'regular',
      checkPermission: vi.fn().mockReturnValue(false),
      isSuperAdmin: false,
    });
    mockUsePlatformSettings.mockReturnValue({
      settings: {
        erc_name: 'Test ERC',
        isLoading: false,
        isFetching: false,
        isSuccess: true,
        isError: false,
        error: null,
      },
    });
    mockUseIrc.mockReturnValue({
      data: { data: { under_renewal: false } },
      isLoading: false,
    });
    mockUseFollowUpHook.mockReturnValue({
      hasFollowUpSubmittedBySU: vi.fn().mockReturnValue(false),
      followUpWithField: vi.fn().mockReturnValue(undefined),
      canMarkFollowUp: vi.fn().mockReturnValue(false),
      canUpdateFollowUp: vi.fn().mockReturnValue(false),
    });

    queryClient.refetchQueries = vi.fn();

    // Reset useFetch mock implementation
    mockUseFetch.mockReturnValue({
      data: undefined,
      error: null,
      isLoading: false,
      isSuccess: false,
      mutate: vi.fn(),
      variables: undefined,
    });
  });

  const renderComponent = (props = {}) => {
    return render(
      <TestProvider>
        <MantineProvider theme={theme}>
          <FollowUpModal {...defaultProps} {...props} />
        </MantineProvider>
      </TestProvider>,
    );
  };

  // it('renders correctly for regular user', () => {
  //   renderComponent();

  //   // Use more flexible text matching
  //   expect(screen.getByText(/mark for follow-up/i)).toBeInTheDocument();
  //   expect(screen.getByText(/test field/i)).toBeInTheDocument();
  //   expect(screen.getByText(/additional notes/i)).toBeInTheDocument();
  //   expect(screen.getByText(/\(optional\)/i)).toBeInTheDocument();

  //   // Check buttons with more flexible matching
  //   const cancelButton = screen.getByRole('button', { name: /cancel/i });
  //   const submitButton = screen.getByRole('button', {
  //     name: /mark for follow-up/i,
  //   });

  //   expect(cancelButton).toBeInTheDocument();
  //   expect(submitButton).toBeInTheDocument();
  // });

  it('renders correctly for admin user', () => {
    mockUseRolePermission.mockReturnValue({
      role: 'admin',
      checkPermission: vi.fn().mockReturnValue(true),
      isSuperAdmin: false,
    });

    renderComponent();

    expect(screen.getByText('Mark as fixed')).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText('Write your notes for Admin'),
    ).toBeInTheDocument();
  });

  it('renders correctly for super admin', () => {
    mockUseRolePermission.mockReturnValue({
      role: 'super-admin',
      checkPermission: vi.fn().mockReturnValue(false),
      isSuperAdmin: true,
    });

    renderComponent({ canSuperAdminUpdateFollowUp: false });

    expect(screen.getByText('Mark for follow-up')).toBeInTheDocument();
  });

  it('disables form when canSuperAdminUpdateFollowUp is true for super admin', () => {
    mockUseRolePermission.mockReturnValue({
      role: 'super-admin',
      checkPermission: vi.fn().mockReturnValue(false),
      isSuperAdmin: true,
    });

    renderComponent({ canSuperAdminUpdateFollowUp: true });

    const textarea = screen.getByRole('textbox');
    expect(textarea).toBeDisabled();
  });

  it('shows unmark button when field is already marked for follow-up', () => {
    mockUseFollowUpHook.mockReturnValue({
      hasFollowUpSubmittedBySU: vi.fn().mockReturnValue(false),
      followUpWithField: vi.fn().mockReturnValue({
        id: 1,
        status: 'pending',
      }),
      canMarkFollowUp: vi.fn().mockReturnValue(true),
      canUpdateFollowUp: vi.fn().mockReturnValue(true),
    });

    renderComponent();

    expect(screen.getByText('Unmark')).toBeInTheDocument();
  });

  // it('calls correct API when submitting as regular user', async () => {
  //   const mockMutate = vi.fn();
  //   mockUseFetch.mockReturnValue({
  //     data: undefined,
  //     error: null,
  //     isLoading: false,
  //     isSuccess: false,
  //     mutate: mockMutate,
  //     variables: undefined,
  //   });

  //   renderComponent();

  //   // First verify the button exists before trying to click it
  //   const submitButton = screen.getByRole('button', {
  //     name: /mark for follow-up/i,
  //   });
  //   expect(submitButton).toBeInTheDocument();

  //   fireEvent.change(screen.getByRole('textbox'), {
  //     target: { value: 'Test notes' },
  //   });
  //   fireEvent.click(submitButton);

  //   await waitFor(() => {
  //     expect(mockMutate).toHaveBeenCalled();
  //   });
  // });

  it('calls correct API when submitting as admin', async () => {
    const mockMutate = vi.fn();
    mockUseFetch.mockReturnValue({
      data: undefined,
      error: null,
      isLoading: false,
      isSuccess: false,
      mutate: mockMutate,
      variables: undefined,
    });

    mockUseRolePermission.mockReturnValue({
      role: 'admin',
      checkPermission: vi.fn().mockReturnValue(true),
      isSuperAdmin: false,
    });

    renderComponent();

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'Admin notes' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Update' }));

    await waitFor(() => {
      expect(mockMutate).toHaveBeenCalled();
    });
  });

  it('handles unmark action correctly', async () => {
    const mockMutate = vi.fn();
    mockUseFetch.mockReturnValue({
      data: undefined,
      error: null,
      isLoading: false,
      isSuccess: false,
      mutate: mockMutate,
      variables: undefined,
    });

    mockUseFollowUpHook.mockReturnValue({
      followUpWithField: vi.fn().mockReturnValue({
        id: 1,
        status: 'pending',
      }),
      hasFollowUpSubmittedBySU: vi.fn().mockReturnValue(false),
      canMarkFollowUp: vi.fn().mockReturnValue(true),
      canUpdateFollowUp: vi.fn().mockReturnValue(true),
    });

    renderComponent();

    fireEvent.click(screen.getByText('Unmark'));

    await waitFor(() => {
      expect(mockMutate).toHaveBeenCalled();
    });
  });

  it('closes modal when cancel button is clicked', () => {
    renderComponent();

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(modals.close).toHaveBeenCalledWith('follow-up');
  });

  it('renders correctly for section fields', () => {
    renderComponent({
      isSection: true,
      section: 'test_section',
    });

    expect(screen.getByText('Test Field')).toBeInTheDocument();
  });

  it('renders correctly for re-follow-up case', () => {
    renderComponent({
      isForReFollowUp: true,
      value: [
        {
          field_name: 'test_field',
          form_group: 'institutional-profile',
          field_title: 'Test Field',
          value: 'test value',
          updated_value: 'updated value',
        },
      ],
    });

    expect(screen.getByText('Test Field')).toBeInTheDocument();
  });
});
