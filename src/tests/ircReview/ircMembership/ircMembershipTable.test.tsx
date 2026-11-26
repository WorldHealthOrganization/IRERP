import { TestProvider } from '@/tests/component/TestProvider';
import IrcMembershipTable from '@pages/auth/ircReview/ircMembership/ircMembershipTable';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, it, vi } from 'vitest';

const membershipModalOpen = vi.fn();
const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>(
      'react-router-dom',
    );
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock('@hooks/useUserQuery', () => ({
  useUserQuery: () => ({
    data: { data: { id: 'user-123' } },
  }),
}));

vi.mock('@hooks/useIrc', () => ({
  default: () => ({
    data: {
      data: {
        id: 'irc-123',
        irc_status: 'active',
        scheduled_for_deactivation: false,
        under_renewal: true, // Fixed here
      },
    },
  }),
}));

vi.mock('@hooks/useFetch', () => ({
  default: () => ({
    data: {
      data: {
        results: [
          {
            id: 'm1',
            profile: {
              id: 'user-999',
              first_name: 'A',
              middle_name: '',
              last_name: 'B',
              image: '',
              gender: 'male',
              is_active: true,
              technical_expertise: [{ name: 'React' }, { name: 'Node.js' }],
              training_certificates: [{ label: 'Agile' }, { label: 'Scrum' }],
            },
            cv_completeness: {
              is_complete: false,
            },
            appointment_letter: null,
            duration_remaining: '2 months',
            role: 'admin',
            reason: 'Deactivated',
            appointment_date_start: '2023-01-01',
            appointment_date_end: '2023-12-31',
          },
        ],
      },
    },
    refetch: vi.fn(),
  }),
}));

vi.mock('@hooks/useFilter', () => ({
  default: () => ({
    filters: {
      status: 'active',
      irc: 'irc-123',
      role: '',
      sort_by: 'role',
      order: 'asc',
    },
    setFilters: vi.fn(),
  }),
}));

vi.mock('@utils/rolePermissions', () => ({
  useRolePermission: () => ({
    checkPermission: () => true,
    isSuperAdmin: true,
  }),
}));

vi.mock('@libs/downloadAuthFile', () => ({
  default: vi.fn(),
}));

vi.mock('@pages/auth/ircReview/utils/useFollowUpHook', () => ({
  default: () => ({
    canMarkFollowUp: true,
    canUpdateFollowUp: true,
    followUpWithField: vi.fn(() => ({
      id: 'follow-1',
      status: 'pending',
    })),
  }),
}));

vi.mock('./components/deactivateMemberModal', () => ({
  default: () => <div data-testid="deactivate-modal">DeactivateModal</div>,
}));

vi.mock('./components/membershipPageModal', () => ({
  handleMembershipPageModalOpen: membershipModalOpen,
}));

// vi.mock('@pages/auth/ircReview/ircMembership/MemberFollowupAction', () => ({
//   default: () => <div data-testid="member-followup">FollowUp</div>,
// }));

// Updated List mock to render rows with rowProps and clickable divs
vi.mock('@components/List', () => ({
  default: ({
    columns,
    data,
    rowProps,
    columnVisibility,
  }: {
    columns: Array<{ id?: string; column?: { id?: string } }>;
    data: Array<Record<string, unknown>>;
    rowProps?: (args: {
      original: Record<string, unknown>;
    }) => Record<string, unknown>;
    columnVisibility?: { state?: Record<string, boolean> };
  }) => (
    <div data-testid="list-component">
      <div data-testid="columns">
        {JSON.stringify(columns.map((col) => col.id || col.column?.id))}
      </div>
      <div data-testid="column-visibility">
        {JSON.stringify(columnVisibility?.state)}
      </div>

      {data && data.length > 0 ? (
        data.map((row, index: number) => {
          const props = rowProps ? rowProps({ original: row }) : {};
          type Profile = {
            first_name: string;
            last_name: string;
          };
          type RowType = {
            id: string;
            profile: Profile;
          };
          const typedRow = row as RowType;
          return (
            <div
              key={
                typeof typedRow.id === 'string' ||
                typeof typedRow.id === 'number'
                  ? typedRow.id
                  : index
              }
              data-testid={`row-${index}`}
              {...props}
            >
              {typedRow.profile.first_name} {typedRow.profile.last_name}
            </div>
          );
        })
      ) : (
        <div>No data</div>
      )}
    </div>
  ),
}));

describe('IrcMembershipTable', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders full table and expected columns', () => {
    render(
      <TestProvider>
        <IrcMembershipTable id="irc-123" />
      </TestProvider>,
    );

    const columnKeys = JSON.parse(
      screen.getByTestId('columns').textContent ?? '[]',
    );

    expect(columnKeys.slice(0, 9)).toEqual([
      'sn',
      'name',
      'technical_expertise',
      'field-of-study',
      'trainings',
      'role',
      'tenure_left',
      'same_institution_affiliation',
      'appointment_letter',
    ]);
    expect(columnKeys).toEqual(
      expect.arrayContaining(['actions-1', 'actions-2']),
    );
  });

  it('hides non-default data columns initially', () => {
    render(
      <TestProvider>
        <IrcMembershipTable id="irc-123" />
      </TestProvider>,
    );

    const visibility = JSON.parse(
      screen.getByTestId('column-visibility').textContent ?? '{}',
    );

    expect(visibility).toEqual({
      reason: false,
      appointment_date_start: false,
      appointment_date_end: false,
      pending_review: false,
      review_complete: false,
      average_review_time: false,
    });
  });

  // it('renders follow-up action and triggers modal for self-only-admin', async () => {
  //   render(
  //     <TestProvider>
  //       <IrcMembershipTable id="irc-123" />
  //     </TestProvider>,
  //   );

  //   // Confirm follow-up action is rendered
  //   expect(screen.getByTestId('member-followup')).toBeInTheDocument();

  //   // Click the first row to trigger onClick in rowProps
  //   const row = screen.getByTestId('row-0');
  //   await userEvent.click(row);

  //   // Expect the membership modal open function to have been called once
  //   expect(membershipModalOpen).toHaveBeenCalledTimes(1);
  // });
});
