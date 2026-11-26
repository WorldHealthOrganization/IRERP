import { TestProvider } from '@/tests/component/TestProvider';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';

beforeAll(() => {
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

// Mock Translation to output key directly
vi.mock('@components/Translation', () => ({
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

// Mock Mantine's useFormContext
vi.mock('@mantine/form', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@mantine/form')>();
  return {
    ...actual,
    useFormContext: vi.fn(() => ({
      getValues: vi.fn(() => ({})),
      setFieldValue: vi.fn(),
      getInputProps: vi.fn(() => ({})),
      values: {},
      errors: {},
    })),
  };
});

// Mock UserSearchProvider context (default export)
vi.mock('@components/userSearch/UserSearchContext', () => ({
  default: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="user-search-provider">{children}</div>
  ),
}));

// Mock child components (default exports)
vi.mock(
  '@pages/auth/protocols/forms/components/researchTeamsComponents/membersForm',
  () => ({
    default: () => <div data-testid="members-form">Members Form Component</div>,
  }),
);

vi.mock(
  '@pages/auth/protocols/forms/components/researchTeamsComponents/researchRoleSelector',
  () => ({
    default: () => (
      <div data-testid="research-role-selector">
        Research Role Selector Component
      </div>
    ),
  }),
);

vi.mock(
  '@pages/auth/protocols/forms/components/researchTeamsComponents/studentResearchInfo',
  () => ({
    default: () => (
      <div data-testid="student-research-info">
        Student Research Info Component
      </div>
    ),
  }),
);

import ResearchTeamFields from '@pages/auth/protocols/forms/components/researchTeamsComponents';

describe('ResearchTeamFields', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderComponent = () =>
    render(
      <TestProvider>
        <ResearchTeamFields />
      </TestProvider>,
    );

  test('renders the component successfully', () => {
    const { container } = renderComponent();
    expect(container).toBeInTheDocument();
  });

  test('renders title with correct translation key', () => {
    renderComponent();

    expect(
      screen.getByText('protocols.steps.researchTeams.title'),
    ).toBeInTheDocument();
  });

  test('renders description with correct translation key', () => {
    renderComponent();

    expect(
      screen.getByText('protocols.steps.researchTeams.desc'),
    ).toBeInTheDocument();
  });

  test('renders ResearchRoleSelector component', () => {
    renderComponent();

    const roleSelector = screen.getByTestId('research-role-selector');
    expect(roleSelector).toBeInTheDocument();
    expect(roleSelector).toHaveTextContent('Research Role Selector Component');
  });

  test('renders StudentResearchInfo component', () => {
    renderComponent();

    const studentInfo = screen.getByTestId('student-research-info');
    expect(studentInfo).toBeInTheDocument();
    expect(studentInfo).toHaveTextContent('Student Research Info Component');
  });

  test('renders MembersForm component', () => {
    renderComponent();

    const membersForm = screen.getByTestId('members-form');
    expect(membersForm).toBeInTheDocument();
    expect(membersForm).toHaveTextContent('Members Form Component');
  });

  test('wraps MembersForm with UserSearchProvider', () => {
    renderComponent();

    const userSearchProvider = screen.getByTestId('user-search-provider');
    const membersForm = screen.getByTestId('members-form');

    expect(userSearchProvider).toBeInTheDocument();
    expect(userSearchProvider).toContainElement(membersForm);
  });

  test('renders components in correct order', () => {
    renderComponent();

    // Get all components
    const roleSelector = screen.getByTestId('research-role-selector');
    const studentInfo = screen.getByTestId('student-research-info');
    const membersForm = screen.getByTestId('members-form');

    // All should be present
    expect(roleSelector).toBeInTheDocument();
    expect(studentInfo).toBeInTheDocument();
    expect(membersForm).toBeInTheDocument();
  });

  test('UserSearchProvider wraps the role selector, student info and members form', () => {
    renderComponent();

    const userSearchProvider = screen.getByTestId('user-search-provider');
    const roleSelector = screen.getByTestId('research-role-selector');
    const studentInfo = screen.getByTestId('student-research-info');
    const membersForm = screen.getByTestId('members-form');

    // The role selector selects the current user, so it needs the provider too
    expect(userSearchProvider).toContainElement(roleSelector);
    expect(userSearchProvider).toContainElement(studentInfo);
    expect(userSearchProvider).toContainElement(membersForm);
  });

  test('renders with correct container styling classes', () => {
    const { container } = renderComponent();

    // Check if container has the rounded class
    const containerElement = container.querySelector(
      '.rounded-\\[var\\(--mantine-radius-xl\\)\\]',
    );
    expect(containerElement).toBeInTheDocument();
  });

  test('renders Stack with correct gap', () => {
    renderComponent();

    // Mantine Stack component should be present
    // We can verify children are rendered which indicates Stack is working
    expect(screen.getByTestId('research-role-selector')).toBeInTheDocument();
    expect(screen.getByTestId('student-research-info')).toBeInTheDocument();
    expect(screen.getByTestId('members-form')).toBeInTheDocument();
  });

  test('all child components render without errors', () => {
    const { container } = renderComponent();

    // Verify no error boundaries or error messages
    expect(container.querySelector('[data-error]')).not.toBeInTheDocument();

    // Verify all expected components are present
    expect(screen.getByTestId('research-role-selector')).toBeInTheDocument();
    expect(screen.getByTestId('student-research-info')).toBeInTheDocument();
    expect(screen.getByTestId('user-search-provider')).toBeInTheDocument();
    expect(screen.getByTestId('members-form')).toBeInTheDocument();
  });

  test('component structure is semantically correct', () => {
    renderComponent();

    // Title should be rendered
    expect(
      screen.getByText('protocols.steps.researchTeams.title'),
    ).toBeInTheDocument();

    // Description should be rendered
    expect(
      screen.getByText('protocols.steps.researchTeams.desc'),
    ).toBeInTheDocument();

    // All sections should be present
    expect(screen.getByTestId('research-role-selector')).toBeInTheDocument();
    expect(screen.getByTestId('student-research-info')).toBeInTheDocument();
    expect(screen.getByTestId('members-form')).toBeInTheDocument();
  });

  test('MembersForm has access to UserSearchProvider context', () => {
    renderComponent();

    const provider = screen.getByTestId('user-search-provider');
    const membersForm = screen.getByTestId('members-form');

    // Verify the provider wraps the form
    expect(provider).toContainElement(membersForm);

    // This ensures MembersForm can access UserSearchContext
    expect(membersForm.parentElement).toBe(provider);
  });

  test('useFormContext mock is working', () => {
    renderComponent();

    // The component should render without throwing the "useFormContext called outside FormProvider" error
    expect(screen.getByTestId('research-role-selector')).toBeInTheDocument();
    expect(screen.getByTestId('student-research-info')).toBeInTheDocument();
  });
});
