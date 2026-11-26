// AnticipatedFields.test.tsx
import { TestProvider } from '@/tests/component/TestProvider';
import AnticipatedFields from '@pages/auth/protocols/forms/components/implementationPlanComponents/anticipatedFields';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi, type Mock } from 'vitest';

// Mock dependencies
vi.mock('react-redux', async () => {
  const actual =
    await vi.importActual<typeof import('react-redux')>('react-redux');
  return { ...actual, useSelector: vi.fn() };
});

vi.mock('@pages/auth/protocols/contexts/protocolFormContext', () => ({
  default: { useProtocolFormContext: vi.fn() },
}));

vi.mock('@components/Form/ReduxFields/ReduxFormGroupField', () => ({
  default: ({ children, label }: any) => (
    <div data-testid="redux-form-group">
      <div data-testid="group-label">{label}</div>
      {children}
    </div>
  ),
}));

vi.mock('@components/Form/ReduxFormField', () => ({
  default: (props: any) => (
    <div data-testid={`field-${props.id}`}>
      <div data-testid={`field-type-${props.id}`}>{props.type}</div>
    </div>
  ),
}));

vi.mock('@components/Translation', () => ({
  default: ({ tkey }: any) => <span data-testid="translation">{tkey}</span>,
}));

// Mock date libraries
vi.mock('date-fns', () => ({
  addDays: vi.fn((date, days) => {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  }),
  startOfTomorrow: vi.fn(() => new Date('2024-01-02')),
}));

vi.mock('dayjs', () => ({
  default: vi.fn(() => ({
    format: vi.fn(() => 'Jan 01, 2024'),
  })),
}));

const { useSelector } = await import('react-redux');
const useProtocolFormContext = (
  await import('@pages/auth/protocols/contexts/protocolFormContext')
).default.useProtocolFormContext;
const { addDays, startOfTomorrow } = await import('date-fns');

const mockUseSelector = useSelector as unknown as Mock;
const mockUseProtocolFormContext = useProtocolFormContext as unknown as Mock;
const mockAddDays = addDays as unknown as Mock;
const mockStartOfTomorrow = startOfTomorrow as unknown as Mock;

describe('AnticipatedFields', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockUseSelector.mockReturnValue({
      form: { implementation_plan: {} },
    });

    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({
        implementation_plan: { enrollment_start_date: null },
      })),
      getInputProps: vi.fn((field) => ({ name: field })),
    } as any);

    mockStartOfTomorrow.mockReturnValue(new Date('2024-01-02'));
  });

  const renderComponent = () =>
    render(
      <TestProvider>
        <AnticipatedFields />
      </TestProvider>,
    );

  test('renders all main components', () => {
    renderComponent();

    expect(screen.getByTestId('redux-form-group')).toBeInTheDocument();
  });

  test('displays title and description with translations', () => {
    renderComponent();

    const translations = screen.getAllByTestId('translation');
    expect(
      translations.some((t) =>
        t.textContent?.includes(
          'protocols.steps.implementationPlan.projectTimeline.title',
        ),
      ),
    ).toBe(true);
    expect(
      translations.some((t) =>
        t.textContent?.includes(
          'protocols.steps.implementationPlan.projectTimeline.desc',
        ),
      ),
    ).toBe(true);
  });

  test('renders all three date picker fields', () => {
    renderComponent();

    expect(
      screen.getByTestId('field-implementation_plan.enrollment_start_date'),
    ).toBeInTheDocument();
    expect(
      screen.getByTestId(
        'field-implementation_plan.enrollment_completion_date',
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByTestId('field-implementation_plan.study_completion_date'),
    ).toBeInTheDocument();
  });

  test('all fields are date-picker type', () => {
    renderComponent();

    expect(
      screen.getByTestId(
        'field-type-implementation_plan.enrollment_start_date',
      ),
    ).toHaveTextContent('date-picker');
    expect(
      screen.getByTestId(
        'field-type-implementation_plan.enrollment_completion_date',
      ),
    ).toHaveTextContent('date-picker');
    expect(
      screen.getByTestId(
        'field-type-implementation_plan.study_completion_date',
      ),
    ).toHaveTextContent('date-picker');
  });

  test('enrollment start date has tomorrow as min date', () => {
    renderComponent();

    expect(
      screen.getByTestId('field-implementation_plan.enrollment_start_date'),
    ).toBeInTheDocument();
    expect(mockStartOfTomorrow).toHaveBeenCalled();
  });

  test('end dates use enrollment start date as min date when available', () => {
    const enrollmentDate = new Date('2024-01-15');
    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({
        implementation_plan: { enrollment_start_date: '2024-01-15' },
      })),
      getInputProps: vi.fn((field) => ({ name: field })),
    } as any);

    mockAddDays.mockReturnValue(new Date('2024-01-16'));

    renderComponent();

    expect(mockAddDays).toHaveBeenCalledWith(enrollmentDate, 1);
  });

  test('uses form context for field management', () => {
    renderComponent();

    expect(mockUseProtocolFormContext).toHaveBeenCalled();
    expect(mockUseProtocolFormContext().getInputProps).toHaveBeenCalledWith(
      'implementation_plan.enrollment_start_date',
    );
    expect(mockUseProtocolFormContext().getInputProps).toHaveBeenCalledWith(
      'implementation_plan.enrollment_completion_date',
    );
    expect(mockUseProtocolFormContext().getInputProps).toHaveBeenCalledWith(
      'implementation_plan.study_completion_date',
    );
  });

  test('uses Redux state', () => {
    renderComponent();

    expect(mockUseSelector).toHaveBeenCalled();
  });
});
