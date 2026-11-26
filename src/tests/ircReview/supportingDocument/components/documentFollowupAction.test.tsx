// src/tests/ircReview/components/DocumentFollowupAction.test.tsx

import { TestProvider } from '@/tests/component/TestProvider';
import { modals } from '@mantine/modals';
import DocumentFollowupAction from '@pages/auth/ircReview/supportingDocuments/components/documentFollowupAction';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// Mock Mantine modals
vi.mock('@mantine/modals', () => ({
  modals: {
    open: vi.fn(),
  },
}));

// Mock useParams
vi.mock('react-router-dom', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router-dom')>()),
  useParams: () => ({ id: 'irc-123' }),
}));

// Mock role permission
vi.mock('@utils/rolePermissions', () => ({
  useRolePermission: () => ({
    isSuperAdmin: true,
    checkPermission: (roles: string[]) => roles.includes('super_admin'),
  }),
}));

describe('DocumentFollowupAction component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const defaultProps = {
    canUpdateFollowUp: true,
    canMarkFollowUp: false,
    currentValue: 'Sample Value',
    fieldName: 'field_name',
    fieldTitle: 'Field Title',
    fieldGroup: 'group_1',
    ircDetails: {
      irc_status: 'pending_approval',
    },
    data: {
      id: 'field-1',
      status: 'pending',
      submitted: true,
      fields: [
        {
          value: 'Test value',
          field_title: 'Field Title',
          form_group: 'group_1',
        },
      ],
      comments: [],
      // Add other required properties with default/mock values if needed
      // Example:
      // irc_feedback: '',
      // follow_up: false,
      // ...etc (fill as per the actual type definition)
    },
  };

  it('should open modal for super admin if follow-up is pending and submitted', () => {
    render(
      <TestProvider>
        {/* @ts-expect-error fix later */}
        <DocumentFollowupAction {...defaultProps} />
      </TestProvider>,
    );

    const iconBtn = screen.getByRole('button');
    fireEvent.click(iconBtn);

    expect(modals.open).toHaveBeenCalledWith(
      expect.objectContaining({
        modalId: 'follow-up',
      }),
    );
  });

  it('should render confirm update button and open modals when status is fixed and not submitted', () => {
    const props = {
      ...defaultProps,
      data: {
        ...defaultProps.data,
        status: 'fixed',
        submitted: false,
        section: 'section_a',
        is_section: true,
      },
    };

    render(
      <TestProvider>
        {/* @ts-expect-error fix later */}
        <DocumentFollowupAction {...props} />
      </TestProvider>,
    );

    const confirmBtn = screen.getByRole('button', { name: /confirm update/i });
    fireEvent.click(confirmBtn);

    expect(modals.open).toHaveBeenCalledWith(
      expect.objectContaining({
        modalId: 'follow-ups-update-confirm-modal',
      }),
    );
  });

  it('should show "Update Confirmed" badge when status is resolved and irc is not active', () => {
    const props = {
      ...defaultProps,
      data: {
        ...defaultProps.data,
        status: 'resolved',
      },
      ircDetails: {
        irc_status: 'inactive',
      },
    };

    render(
      <TestProvider>
        {/* @ts-expect-error fix later */}
        <DocumentFollowupAction {...props} />
      </TestProvider>,
    );

    expect(screen.getByText(/update confirmed/i)).toBeInTheDocument();
  });

  it('should render "Mark for Follow-Up" button and open modal', () => {
    const props = {
      ...defaultProps,
      canMarkFollowUp: true,
      data: {
        ...defaultProps.data,
        status: 'resolved',
      },
    };

    render(
      <TestProvider>
        {/* @ts-expect-error fix later */}
        <DocumentFollowupAction {...props} />
      </TestProvider>,
    );

    const markBtn = screen.getByRole('button', {
      name: /mark for follow-up/i,
    });

    fireEvent.click(markBtn);

    expect(modals.open).toHaveBeenCalledWith(
      expect.objectContaining({
        modalId: 'follow-up',
      }),
    );
  });
});
