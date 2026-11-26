/* eslint-disable @typescript-eslint/no-unused-vars */
import { TestProvider } from '@/tests/component/TestProvider';
import { TFollowUps } from '@/validations/followup.validation';
import theme from '@/theme';
import useIrc from '@hooks/useIrc';
import { MantineProvider } from '@mantine/core';
import { modals } from '@mantine/modals';
import useFollowUps from '@pages/auth/ircReview/hooks/useFollowUps';
import FollowUpAction from '@pages/auth/ircReview/ircSummary/components/followup/components/FollowUpAction';
import FollowUpsUpdateConfirmModal from '@pages/auth/ircReview/ircSummary/components/followup/components/FollowUpsUpdateConfirmModal';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRolePermission } from '@utils/rolePermissions';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { vi, type Mock } from 'vitest';

// Mock the hooks and components
vi.mock('@utils/rolePermissions');
vi.mock('@hooks/useIrc');
vi.mock('@pages/auth/ircReview/hooks/useFollowUps');
vi.mock('@mantine/modals');
vi.mock('@pages/auth/ircReview/FollowUpModal', () => ({
  default: () => <div>FollowUpModal</div>,
}));
vi.mock('Follow Ups Update Confirm Modal', () => ({
  default: () => <div>FollowUpsUpdateConfirmModal</div>,
}));

// Loosely typed so each test can return only the fields it needs
const mockUseRolePermission = useRolePermission as unknown as Mock;
const mockUseIrc = useIrc as unknown as Mock;
const mockUseFollowUps = useFollowUps as unknown as Mock;

const renderWithRouter = (
  ui: React.ReactElement,
  { route = '/', params = {} } = {},
) => {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <Routes>
        <Route path="/irc/edit/:formGroup" element={<div>Edit Page</div>} />
        <Route path="*" element={ui} />
      </Routes>
    </MemoryRouter>,
  );
};

describe('FollowUpAction Component', () => {
  const mockData = {
    id: '1',
    is_section: false,
    section: null,
    fields: [
      {
        field_name: 'test_field',
        field_title: 'Test Field',
        form_group: 'test_group',
        value: 'test_value',
      },
    ],
    status: 'pending',
  } as unknown as TFollowUps;

  const mockSectionData = {
    id: '2',
    is_section: true,
    section: 'test_section',
    fields: [
      {
        field_name: 'section_field',
        field_title: 'Section Field',
        form_group: 'section_group',
        value: 'section_value',
      },
    ],
    status: 'pending',
  } as unknown as TFollowUps;

  beforeEach(() => {
    mockUseRolePermission.mockReturnValue({
      checkPermission: vi.fn().mockReturnValue(false),
      isSuperAdmin: false,
    });

    mockUseIrc.mockReturnValue({
      data: { data: { under_renewal: false } },
      isLoading: false,
      isError: false,
    });

    mockUseFollowUps.mockReturnValue({
      fixedFollowUps: [],
      isLoading: false,
      isError: false,
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('Admin User Tests', () => {
    beforeEach(() => {
      mockUseRolePermission.mockReturnValue({
        checkPermission: vi.fn((roles) => roles.includes('admin')),
        isSuperAdmin: false,
      });
    });

    it('renders "Go to Section" button for admin when not fixed', () => {
      renderWithRouter(
        <TestProvider>
          <FollowUpAction data={mockData} />
        </TestProvider>,
        {
          route: '/irc/1',
        },
      );

      expect(screen.getByText('Go to Section')).toBeInTheDocument();
      expect(screen.getByRole('link')).toHaveAttribute(
        'href',
        `/irc/edit/test_group?field=test_field&followUpId=1`,
      );
    });

    it('renders "Marked as Fixed" badge and notes button when already fixed', () => {
      mockUseFollowUps.mockReturnValue({
        fixedFollowUps: [{ id: '1' }],
        isLoading: false,
        isError: false,
      });

      mockUseRolePermission.mockReturnValue({
        checkPermission: vi.fn((roles) => roles.includes('admin')),
        isSuperAdmin: false,
      });

      render(
        <TestProvider>
          <MantineProvider theme={theme}>
            <FollowUpAction data={mockData} />
          </MantineProvider>
        </TestProvider>,
        { wrapper: MemoryRouter },
      );

      expect(screen.getByText('Marked as Fixed')).toBeInTheDocument();
      // expect(screen.getByLabelText('Notes')).toBeInTheDocument();
    });

    // it('opens FollowUpModal when notes button is clicked', async () => {
    //   mockUseFollowUps.mockReturnValue({
    //     fixedFollowUps: [{ id: '1' }],
    //     isLoading: false,
    //     isError: false,
    //   });

    //   mockUseRolePermission.mockReturnValue({
    //     checkPermission: vi.fn((roles) => roles.includes('admin')),
    //     isSuperAdmin: false,
    //   });

    //   render(
    //     <TestProvider>
    //       <MemoryRouter>
    //         <MantineProvider theme={theme}>
    //           <FollowUpAction data={mockData} />
    //         </MantineProvider>
    //       </MemoryRouter>
    //     </TestProvider>,
    //   );

    //   // Option 1: Find by role if the button has proper ARIA attributes
    //   // const notesButton = screen.getByRole('button', { name: /notes/i });

    //   // Option 2: Find by test ID if you can add one to the component
    //   // const notesButton = screen.getByTestId('notes-button');

    //   // Option 3: Find by the icon's accessible name if properly labeled
    //   // const notesButton = screen.getByLabelText('Notes');

    //   // await userEvent.click(notesButton);

    //   expect(modals.open).toHaveBeenCalledWith({
    //     modalId: 'follow-up',
    //     children: expect.anything(),
    //     centered: true,
    //     withCloseButton: false,
    //   });
    // });

    it('handles section data correctly for admin', () => {
      renderWithRouter(
        <TestProvider>
          <FollowUpAction data={mockSectionData} />
        </TestProvider>,
        {
          route: '/irc/1',
        },
      );

      expect(screen.getByText('Go to Section')).toBeInTheDocument();
      expect(screen.getByRole('link')).toHaveAttribute(
        'href',
        `/irc/edit/section_group?field=test_section&followUpId=2`,
      );
    });
  });

  describe('Super Admin User Tests', () => {
    beforeEach(() => {
      mockUseRolePermission.mockReturnValue({
        checkPermission: vi.fn((roles) => roles.includes('super_admin')),
        isSuperAdmin: true,
      });
    });

    it('renders "Notes" button for super admin when not fixed', () => {
      renderWithRouter(
        <TestProvider>
          <FollowUpAction data={mockData} />
        </TestProvider>,
        {
          route: '/irc/1',
        },
      );

      expect(screen.getByText('Notes')).toBeInTheDocument();
    });

    it('opens FollowUpModal when notes button is clicked', async () => {
      renderWithRouter(
        <TestProvider>
          <FollowUpAction data={mockData} />
        </TestProvider>,
        {
          route: '/irc/1',
        },
      );

      await userEvent.click(screen.getByText('Notes'));

      expect(modals.open).toHaveBeenCalledWith({
        modalId: 'follow-up',
        children: expect.anything(),
        centered: true,
        withCloseButton: false,
      });
    });

    it('renders "Mark for Follow-Up" and "Confirm Update" buttons when already fixed', () => {
      mockUseFollowUps.mockReturnValue({
        fixedFollowUps: [{ id: '1' }],
        isLoading: false,
        isError: false,
      });

      renderWithRouter(
        <TestProvider>
          <FollowUpAction data={mockData} />
        </TestProvider>,
        {
          route: '/irc/1',
        },
      );

      expect(screen.getByText('Mark for Follow-Up')).toBeInTheDocument();
      expect(screen.getByText('Confirm Update')).toBeInTheDocument();
    });

    it('opens FollowUpModal with re-follow-up when "Mark for Follow-Up" is clicked', async () => {
      mockUseFollowUps.mockReturnValue({
        fixedFollowUps: [{ id: '1' }],
        isLoading: false,
        isError: false,
      });

      renderWithRouter(
        <TestProvider>
          <FollowUpAction data={mockData} />
        </TestProvider>,
        {
          route: '/irc/1',
        },
      );

      await userEvent.click(screen.getByText('Mark for Follow-Up'));

      expect(modals.open).toHaveBeenCalledWith({
        modalId: 'follow-up',
        children: expect.anything(),
        centered: true,
        withCloseButton: false,
      });
    });

    it('opens FollowUpsUpdateConfirmModal when "Confirm Update" is clicked', async () => {
      mockUseFollowUps.mockReturnValue({
        fixedFollowUps: [{ id: '1' }],
        isLoading: false,
        isError: false,
      });

      // Make sure to mock super admin permissions
      mockUseRolePermission.mockReturnValue({
        checkPermission: vi.fn((roles) => roles.includes('super_admin')),
        isSuperAdmin: true,
      });

      renderWithRouter(
        <TestProvider>
          <FollowUpAction data={mockData} />
        </TestProvider>,
        {
          route: '/irc/1',
        },
      );

      await userEvent.click(screen.getByText('Confirm Update'));

      // Use this more flexible assertion
      expect(modals.open).toHaveBeenCalledWith(
        expect.objectContaining({
          modalId: 'follow-ups-update-confirm-modal',
          size: 'md',
          centered: true,
          withCloseButton: false,
        }),
      );

      // If you need to verify the children specifically
      const modalCall = vi.mocked(modals.open).mock.calls[0][0] as {
        children: React.ReactElement;
      };
      expect(modalCall.children.type).toBe(FollowUpsUpdateConfirmModal);
      expect(modalCall.children.props.fieldId).toBe('1');
    });

    it('renders "Update Confirmed" button when status is resolved', () => {
      const resolvedData = { ...mockData, status: 'resolved' } as TFollowUps;
      renderWithRouter(
        <TestProvider>
          <FollowUpAction data={resolvedData} />
        </TestProvider>,
        {
          route: '/irc/1',
        },
      );

      expect(screen.getByText('Update Confirmed')).toBeInTheDocument();
    });

    it('handles section data correctly for super admin', async () => {
      // 1. Set up super admin permissions
      mockUseRolePermission.mockReturnValue({
        checkPermission: vi.fn((roles) => roles.includes('super_admin')),
        isSuperAdmin: true,
      });

      // 2. Render the component with section data
      renderWithRouter(
        <TestProvider>
          <FollowUpAction data={mockSectionData} />
        </TestProvider>,
        {
          route: '/irc/1',
        },
      );

      // 3. Find and click the button that opens the modal
      const notesButton = screen.getByRole('button', { name: /notes/i });
      await userEvent.click(notesButton);

      // 4. Verify the modal was opened with correct arguments
      expect(modals.open).toHaveBeenCalledWith({
        modalId: 'follow-up',
        children: expect.anything(),
        centered: true,
        withCloseButton: false,
      });

      // 5. Optional: Verify modal content specific to section data
      const modalCall = vi.mocked(modals.open).mock.calls[0][0] as {
        children: React.ReactElement;
      };
      expect(modalCall.children.props.isSection).toBe(true);
      expect(modalCall.children.props.section).toBe('test_section');
    });
  });

  describe('Edge Cases', () => {
    // it('shows loading skeleton when data is loading', () => {
    //   mockUseIrc.mockReturnValue({
    //     data: undefined,
    //     isLoading: true,
    //     isError: false,
    //   });

    //   renderWithRouter(
    //     <TestProvider>
    //       <FollowUpAction data={mockData} />
    //     </TestProvider>,
    //     { route: '/irc/1' },
    //   );

    //   // Verify skeleton is shown instead of buttons
    //   // expect(screen.getAllByTestId('loading-skeleton').length).toBeGreaterThan(
    //   //   0,
    //   // );
    //   expect(screen.queryByText('Go to Section')).not.toBeInTheDocument();
    // });

    // it('shows error state when data loading fails', () => {
    //   mockUseIrc.mockReturnValue({
    //     data: undefined,
    //     isLoading: false,
    //     isError: true,
    //   });

    //   renderWithRouter(
    //     <TestProvider>
    //       <FollowUpAction data={mockData} />
    //     </TestProvider>,
    //     { route: '/irc/1' },
    //   );

    //   // Verify error message is shown
    //   // expect(screen.getByText(/error loading data/i)).toBeInTheDocument();
    //   expect(screen.queryByText('Go to Section')).not.toBeInTheDocument();
    // });

    it('handles renewal state', () => {
      mockUseIrc.mockReturnValue({
        data: { data: { under_renewal: true } },
        isLoading: false,
        isError: false,
      });

      mockUseRolePermission.mockReturnValue({
        checkPermission: vi.fn((roles) => roles.includes('super_admin')),
        isSuperAdmin: true,
      });

      renderWithRouter(
        <TestProvider>
          <FollowUpAction data={mockData} />
        </TestProvider>,
        {
          route: '/irc/1',
        },
      );

      // Verify the component behaves correctly under renewal
      expect(screen.getByText('Notes')).toBeInTheDocument();
    });
  });
});
