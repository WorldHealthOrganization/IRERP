import { TestProvider } from '@/tests/component/TestProvider';
import FieldWithMarkFollowUp from '@pages/auth/ircReview/FieldWithMarkFollowUp';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import type { ComponentProps } from 'react';

vi.mock('react-router-dom', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router-dom')>()),
  useParams: vi.fn(() => ({ id: '1' })),
}));

// This mock is now properly defined
vi.mock('@hooks/useIrc', () => ({
  default: vi.fn(() => ({
    data: {
      data: {
        status: 'approved',
        under_renewal: false,
      },
    },
    isLoading: false,
  })),
}));

vi.mock('@mantine/modals', () => ({
  modals: {
    open: vi.fn(),
  },
}));

vi.mock('@utils/rolePermissions', () => ({
  useRolePermission: vi.fn(() => ({
    checkPermission: vi.fn(() => true),
    isSuperAdmin: true,
  })),
}));

vi.mock('@pages/auth/ircReview/utils/useFollowUpHook', () => ({
  default: vi.fn(() => ({
    canMarkFollowUp: vi.fn(() => true),
    followUpWithField: vi.fn(() => null),
  })),
}));
describe('FieldWithMarkFollowUp', () => {
  const defaultProps = {
    fieldName: 'testField',
    fieldGroup: 'institutional-profile',
    fieldTitle: 'Test Field',
    value: 'Test Value',
  } as unknown as ComponentProps<typeof FieldWithMarkFollowUp>;

  const renderComponent = (props = {}) => {
    return render(
      <TestProvider>
        <FieldWithMarkFollowUp {...defaultProps} {...props} />
      </TestProvider>,
    );
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders basic field container with title and value', () => {
    renderComponent();

    expect(screen.getByTestId('field-container')).toBeInTheDocument();
    expect(screen.getByTestId('field-title')).toHaveTextContent('Test Field');
    expect(screen.getByTestId('field-value')).toHaveTextContent('Test Value');
  });

  it('hides title when showTitle is false', () => {
    renderComponent({ showTitle: false });

    expect(screen.queryByTestId('field-title')).not.toBeInTheDocument();
    expect(screen.getByTestId('field-value')).toBeInTheDocument();
  });

  //   describe('when IRC is pending approval', () => {
  //     it('renders follow-up wrapper when IRC is pending approval', () => {
  //       // Mock useIrc to return pending_approval status
  //       (useIrc as unknown as Mock).mockReturnValue({
  //         data: {
  //           data: {
  //             status: 'pending_approval',
  //             under_renewal: false,
  //           },
  //         },
  //         isLoading: false,
  //       } as any);

  //       renderComponent();

  //       expect(screen.getByTestId('follow-up-wrapper')).toBeInTheDocument();
  //       expect(
  //         screen.getByTestId('action-buttons-container'),
  //       ).toBeInTheDocument();
  //     });

  //     it('renders follow-up wrapper when IRC is under renewal', () => {
  //       // Mock useIrc to return under_renewal: true
  //       (useIrc as unknown as Mock).mockReturnValue({
  //         data: {
  //           data: {
  //             status: 'approved',
  //             under_renewal: true,
  //           },
  //         },
  //         isLoading: false,
  //       } as any);

  //       renderComponent();

  //       expect(screen.getByTestId('follow-up-wrapper')).toBeInTheDocument();
  //       expect(
  //         screen.getByTestId('action-buttons-container'),
  //       ).toBeInTheDocument();
  //     });

  //     it('shows mark follow-up button on hover', async () => {
  //       renderComponent({}, { status: 'pending_approval' } as IRC);

  //       const wrapper = screen.getByTestId('follow-up-wrapper');
  //       fireEvent.mouseEnter(wrapper);

  //       await waitFor(() => {
  //         expect(screen.getByTestId('mark-followup-button')).toBeInTheDocument();
  //       });
  //     });

  //     it('opens follow-up modal when mark button is clicked', async () => {
  //       renderComponent({}, { status: 'pending_approval' } as IRC);

  //       const wrapper = screen.getByTestId('follow-up-wrapper');
  //       fireEvent.mouseEnter(wrapper);

  //       const markButton = await screen.findByTestId('mark-followup-button');
  //       fireEvent.click(markButton);

  //       expect(vi.mocked(modals.open)).toHaveBeenCalledWith({
  //         modalId: 'follow-up',
  //         children: expect.anything(),
  //         centered: true,
  //         withCloseButton: false,
  //       });
  //     });

  //     it('shows follow-up tooltip on hover', async () => {
  //       renderComponent({}, { status: 'pending_approval' } as IRC);

  //       const wrapper = screen.getByTestId('follow-up-wrapper');
  //       fireEvent.mouseEnter(wrapper);

  //       await waitFor(() => {
  //         expect(screen.getByTestId('followup-tooltip')).toBeInTheDocument();
  //       });
  //     });
  //   });

  //   describe('with existing follow-ups', () => {
  //     beforeEach(() => {
  //       vi.mocked(
  //         require('@pages/auth/ircReview/utils/useFollowUpHook').default,
  //       ).mockReturnValue({
  //         canMarkFollowUp: vi.fn(() => false),
  //         followUpWithField: vi.fn(() => ({
  //           id: 'followup-1',
  //           status: 'pending',
  //           submitted: false,
  //           fields: [{ field_title: 'Test Field', value: 'Test Value' }],
  //         })),
  //       });
  //     });
  //     it('shows edit button for pending follow-up', () => {
  //       renderComponent({}, { status: 'pending_approval' } as IRC);

  //       expect(screen.getByTestId('edit-follow-up-button')).toBeInTheDocument();
  //     });

  //     it('shows resolved badge for resolved follow-up', () => {
  //       vi.mocked(require('./utils/useFollowUpHook').default).mockReturnValue({
  //         canMarkFollowUp: vi.fn(() => false),
  //         followUpWithField: vi.fn(() => ({
  //           id: 'followup-1',
  //           status: 'resolved',
  //           submitted: true,
  //         })),
  //       });

  //       renderComponent({}, { status: 'pending_approval' } as IRC);

  //       expect(screen.getByTestId('resolved-badge')).toBeInTheDocument();
  //     });

  //     it('shows actions for fixed follow-up', () => {
  //       vi.mocked(require('./utils/useFollowUpHook').default).mockReturnValue({
  //         canMarkFollowUp: vi.fn(() => false),
  //         followUpWithField: vi.fn(() => ({
  //           id: 'followup-1',
  //           status: 'fixed',
  //           submitted: false,
  //           fields: [{ field_title: 'Test Field', value: 'Test Value' }],
  //         })),
  //       });

  //       renderComponent({}, { status: 'pending_approval' } as IRC);

  //       expect(screen.getByTestId('fixed-followup-actions')).toBeInTheDocument();
  //       expect(
  //         screen.getByTestId('edit-fixed-followup-button'),
  //       ).toBeInTheDocument();
  //       expect(screen.getByTestId('confirm-update-button')).toBeInTheDocument();
  //     });

  //     it('opens edit modal when edit button is clicked', () => {
  //       renderComponent({}, { status: 'pending_approval' } as IRC);

  //       fireEvent.click(screen.getByTestId('edit-follow-up-button'));

  //       expect(vi.mocked(modals.open)).toHaveBeenCalled();
  //     });

  //     it('opens confirm modal when confirm button is clicked', () => {
  //       vi.mocked(require('./utils/useFollowUpHook').default).mockReturnValue({
  //         canMarkFollowUp: vi.fn(() => false),
  //         followUpWithField: vi.fn(() => ({
  //           id: 'followup-1',
  //           status: 'fixed',
  //           submitted: false,
  //           fields: [{ field_title: 'Test Field', value: 'Test Value' }],
  //         })),
  //       });

  //       renderComponent({}, { status: 'pending_approval' } as IRC);

  //       fireEvent.click(screen.getByTestId('confirm-update-button'));

  //       expect(vi.mocked(modals.open)).toHaveBeenCalledWith({
  //         modalId: 'follow-ups-update-confirm-modal',
  //         size: 'md',
  //         children: expect.anything(),
  //         centered: true,
  //         padding: rem(24),
  //         withCloseButton: false,
  //       });
  //     });
  //   });

  it('renders custom component when provided', () => {
    const CustomComponent = () => (
      <div data-testid="custom-component">Custom</div>
    );
    renderComponent({ component: CustomComponent });

    expect(screen.getByTestId('custom-component')).toBeInTheDocument();
  });
});
