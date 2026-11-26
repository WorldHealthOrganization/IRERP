import { TestProvider } from '@/tests/component/TestProvider';
import FieldWithMarkFollowUp from '@pages/auth/ircReview/FieldWithMarkFollowUp';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, test, vi } from 'vitest';

// Mock dependencies
// vi.mock('react-router-dom', () => ({
//   useParams: vi.fn(() => ({ id: '123' })),
//   ...vi.importActual<typeof import('react-router-dom')>('react-router-dom'),
// }));

vi.mock('@mantine/modals', () => ({
  modals: {
    open: vi.fn(),
    close: vi.fn(),
  },
}));

vi.mock('@hooks/useIrc', () => ({
  default: vi.fn(() => ({
    data: { data: { under_renewal: false } },
    isLoading: false,
  })),
}));

vi.mock('@utils/rolePermissions', () => ({
  useRolePermission: vi.fn(() => ({
    checkPermission: vi.fn(() => false),
    isSuperAdmin: false,
  })),
}));

vi.mock('./utils/useFollowUpHook', () => ({
  default: vi.fn(() => ({
    canMarkFollowUp: vi.fn(() => true),
    followUpWithField: vi.fn(() => null),
  })),
}));

describe('FieldWithMarkFollowUp', () => {
  const TestComponent = () => <div>Test Component</div>;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('renders basic field without follow-up wrapper when not pending approval', () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <FieldWithMarkFollowUp
            fieldTitle="Test Field"
            value="Test Value"
            fieldGroup="irc-details"
          />
        </MemoryRouter>
      </TestProvider>,
    );

    expect(screen.getByText('Test Field')).toBeInTheDocument();
    expect(screen.getByText('Test Value')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Mark for Follow-Up/ }),
    ).toBeNull();
  });

  test('renders custom component when provided', () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <FieldWithMarkFollowUp
            fieldTitle="Test Field"
            component={TestComponent}
            fieldGroup="irc-details"
          />
        </MemoryRouter>
      </TestProvider>,
    );

    expect(screen.getByText('Test Component')).toBeInTheDocument();
  });
});
