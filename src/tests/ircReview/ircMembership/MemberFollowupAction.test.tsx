import { TestProvider } from '@/tests/component/TestProvider';
import MemberFollowupAction from '@pages/auth/ircReview/ircMembership/MemberFollowupAction';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

declare global {
  var __mockModalOpen: ReturnType<typeof vi.fn>;
}

// ✅ Mock FollowUpModal
vi.mock('@pages/auth/ircReview/FollowUpModal', () => ({
  default: () => <div data-testid="follow-up-modal">FollowUpModal</div>,
}));

// ✅ Mock FollowUpsUpdateConfirmModal
vi.mock(
  '@pages/auth/ircReview/ircSummary/components/followup/components/FollowUpsUpdateConfirmModal',
  () => ({
    default: () => <div data-testid="confirm-modal">ConfirmModal</div>,
  }),
);

// ✅ Mock rolePermissions hook
vi.mock('@utils/rolePermissions', () => ({
  useRolePermission: () => ({
    isSuperAdmin: true,
    checkPermission: (roles: string[]) => roles.includes('super_admin'),
  }),
}));

// ✅ Use globalThis for hoist-safe modal mock
vi.mock('@mantine/modals', async () => {
  globalThis.__mockModalOpen = vi.fn();
  const actual =
    await vi.importActual<typeof import('@mantine/modals')>('@mantine/modals');
  return {
    ...actual,
    modals: {
      ...actual.modals,
      open: globalThis.__mockModalOpen,
    },
  };
});

describe('MemberFollowupAction', () => {
  let mockModalOpen: typeof globalThis.__mockModalOpen;

  beforeEach(() => {
    mockModalOpen = globalThis.__mockModalOpen;
    mockModalOpen.mockClear();
  });

  const baseMember = {
    id: 'member-1',
    irc: 101,
    appointment_letter: [{ file: 'doc.pdf', title: 'Appointment Letter' }],
    appointment_date_start: '2024-01-01',
    appointment_date_end: '2025-01-01',
    role: 'chairperson',
    status: 'active',
    cv_completeness: 100,
    same_institution_affiliation: false,
    previous_role: 'member',
    created_at: '2023-01-01T00:00:00Z',
    updated_at: '2023-06-01T00:00:00Z',
    profile: {
      first_name: 'John',
      middle_name: 'K',
      last_name: 'Doe',
      email: 'john.doe@example.com',
      date_of_birth: '1990-01-01',
      date_joined: '2020-01-01',
      last_login: '2024-01-01',
      is_email_verified: true,
      gender: 'male',
      phone_number: '1234567890',
      address: '123 Main St',
      city: 'Testville',
      country: 'Testland',
      institution: 'Test University',
      department: 'Test Department',
      position: 'Professor',
      academic_rank: 'Senior',
      specialty: 'Testing',
      sub_specialty: 'Unit Testing',
      professional_title: 'Dr.',
      registration_number: 'REG123',
      license_number: 'LIC456',
      license_expiry: '2030-01-01',
      passport_number: 'P1234567',
      passport_expiry: '2030-01-01',
      nationality: 'Testian',
      marital_status: 'single',
      emergency_contact: 'Jane Doe',
      emergency_phone: '0987654321',
      photo: '',
      cv: '',
      signature: '',
      laboratory_practice_training: '',
    },
  };

  const mockFollowUp = {
    id: 'fu1',
    status: 'pending',
    submitted: true,
    fields: [
      {
        field_title: 'Test Field',
        form_group: 'irc-membership',
        value: 'value',
      },
    ],
    section: null,
    is_section: false,
  };

  const props = {
    data: baseMember,
    canMarkFollowUp: () => true,
    canUpdateFollowUp: () => false,
    followUpWithField: () => mockFollowUp,
  };

  it('renders follow-up icons for super admin and opens modal on click', () => {
    render(
      <TestProvider>
        {/* @ts-expect-error: testing props */}
        <MemberFollowupAction {...props} />
      </TestProvider>,
    );

    const noteIcon = screen
      .getAllByRole('button')
      .find((btn) => btn.querySelector('svg'));
    expect(noteIcon).toBeTruthy();

    fireEvent.click(noteIcon!);
    expect(mockModalOpen).toHaveBeenCalled();
  });

  it('renders fixed + unsubmitted follow-up actions with confirm modal', () => {
    const propsWithFixed = {
      ...props,
      followUpWithField: () => ({
        ...mockFollowUp,
        status: 'fixed',
        submitted: false,
      }),
    };

    render(
      <TestProvider>
        {/*  @ts-expect-error: testing props */}
        <MemberFollowupAction {...propsWithFixed} />
      </TestProvider>,
    );
    const buttons = screen.getAllByRole('button');
    expect(buttons.length).toBeGreaterThanOrEqual(2);

    fireEvent.click(buttons[0]);
    fireEvent.click(buttons[1]);
    expect(mockModalOpen).toHaveBeenCalledTimes(2);
  });

  it('renders red flag icon when canMarkFollowUp is true', () => {
    const propsCanMark = {
      ...props,
      canMarkFollowUp: () => true,
      followUpWithField: () => undefined,
    };

    render(
      <TestProvider>
        {/* @ts-expect-error: testing props */}
        <MemberFollowupAction {...propsCanMark} />
      </TestProvider>,
    );
    const flagIcon = screen.getByRole('button');
    fireEvent.click(flagIcon);
    expect(mockModalOpen).toHaveBeenCalled();
  });
});
