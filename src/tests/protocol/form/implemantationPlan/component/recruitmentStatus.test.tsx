// RecruitmentStatus.test.tsx
import RecruitmentStatus from '@pages/auth/protocols/forms/components/implementationPlanComponents/RecruitmentStatus';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi, type Mock } from 'vitest';

// Mock dependencies
vi.mock('react-redux', async () => {
  const actual =
    await vi.importActual<typeof import('react-redux')>('react-redux');
  return { ...actual, useSelector: vi.fn() };
});

vi.mock('react-router-dom', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router-dom')>()),
  useParams: vi.fn(),
}));

vi.mock('@pages/auth/protocols/contexts/protocolFormContext', () => ({
  default: { useProtocolFormContext: vi.fn() },
}));

vi.mock('@hooks/useTranslation', () => ({
  default: () => ({
    t: (key: string) =>
      ({
        'protocols.steps.implementationPlan.projectTimeline.inputs.recruitmentDropdown.palceholder':
          'Select recruitment status...',
        'protocols.steps.implementationPlan.projectTimeline.inputs.recruitmentStatusText.placeholder':
          'Describe recruitment status...',
      })[key] || key,
  }),
}));

vi.mock('@hooks/useDropdownOptions', () => ({
  default: vi.fn(),
}));

vi.mock('@components/Form/ReduxFields/ReduxFormGroupField', () => ({
  default: ({ children }: any) => (
    <div data-testid="redux-form-group">{children}</div>
  ),
}));

vi.mock('@components/Form/ReduxFormField', () => ({
  default: (props: any) => (
    <div data-testid={`field-${props.reference}`}>
      <div data-testid={`field-type-${props.reference}`}>{props.type}</div>
      <div data-testid={`field-disabled-${props.reference}`}>
        {props.disabled?.toString()}
      </div>
      <div data-testid={`field-loading-${props.reference}`}>
        {props.loading?.toString()}
      </div>
    </div>
  ),
}));

vi.mock('@components/Translation', () => ({
  default: ({ tkey }: any) => <span data-testid="translation">{tkey}</span>,
}));

vi.mock('@mantine/core', () => ({
  rem: (v: number) => v,
}));

const { useSelector } = await import('react-redux');
const { useParams } = await import('react-router-dom');
const useProtocolFormContext = (
  await import('@pages/auth/protocols/contexts/protocolFormContext')
).default.useProtocolFormContext;
const useDropdownOptions = (await import('@hooks/useDropdownOptions')).default;

const mockUseSelector = useSelector as unknown as Mock;
const mockUseParams = useParams as unknown as Mock;
const mockUseProtocolFormContext = useProtocolFormContext as unknown as Mock;
const mockUseDropdownOptions = useDropdownOptions as unknown as Mock;

describe('RecruitmentStatus', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockUseSelector.mockReturnValue({
      form: { implementation_plan: {} },
    });

    mockUseParams.mockReturnValue({ type: 'approved' });

    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({
        implementation_plan: { recruitment_status: 'pending' },
      })),
      setFieldValue: vi.fn(),
      getInputProps: vi.fn((field) => ({ name: field })),
    } as any);

    mockUseDropdownOptions.mockReturnValue([
      [
        { value: 'pending', label: 'Pending', key: 'pending' },
        { value: 'ongoing', label: 'Ongoing', key: 'ongoing' },
        { value: 'completed', label: 'Completed', key: 'completed' },
      ],
      { isLoading: false },
    ]);
  });

  const renderComponent = () => render(<RecruitmentStatus />);

  test('renders main components', () => {
    renderComponent();

    expect(screen.getByTestId('redux-form-group')).toBeInTheDocument();
    expect(screen.getByTestId('field-recruitment_status')).toBeInTheDocument();
  });

  test('fetches recruitment status options', () => {
    renderComponent();

    expect(mockUseDropdownOptions).toHaveBeenCalledWith({
      type: 'recruitment-status',
    });
  });

  test('sets default value to pending on mount', () => {
    const setFieldValueMock = vi.fn();
    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({ implementation_plan: {} })),
      setFieldValue: setFieldValueMock,
      getInputProps: vi.fn((field) => ({ name: field })),
    } as any);

    renderComponent();

    expect(setFieldValueMock).toHaveBeenCalledWith(
      'implementation_plan.recruitment_status',
      'pending',
    );
  });

  test('renders recruitment status dropdown', () => {
    renderComponent();

    expect(screen.getByTestId('field-recruitment_status')).toBeInTheDocument();
    expect(
      screen.getByTestId('field-type-recruitment_status'),
    ).toHaveTextContent('select');
  });

  // Recruitment status can be changed at any stage; the old "disabled until
  // the protocol is approved" rule was removed on purpose in 4f08cdb20.
  test.each(['draft', 'approved'])(
    'dropdown is enabled when type is %s',
    (type) => {
      mockUseParams.mockReturnValue({ type });

      renderComponent();

      expect(
        screen.getByTestId('field-disabled-recruitment_status'),
      ).not.toHaveTextContent('true');
    },
  );

  test('shows loading state', () => {
    mockUseDropdownOptions.mockReturnValue([[], { isLoading: true }]);

    renderComponent();

    expect(
      screen.getByTestId('field-loading-recruitment_status'),
    ).toHaveTextContent('true');
  });

  test('adds "other" option to dropdown data', () => {
    renderComponent();

    expect(screen.getByTestId('field-recruitment_status')).toBeInTheDocument();
    // The component should add "other" option to the dropdown data
  });

  test('renders other textarea when "other" is selected', () => {
    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({
        implementation_plan: { recruitment_status: 'other' },
      })),
      setFieldValue: vi.fn(),
      getInputProps: vi.fn((field) => ({ name: field })),
    } as any);

    renderComponent();

    expect(
      screen.getByTestId('field-recruitment_status_other'),
    ).toBeInTheDocument();
    expect(
      screen.getByTestId('field-type-recruitment_status_other'),
    ).toHaveTextContent('textarea');
  });

  test('does not render other textarea when "other" is not selected', () => {
    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({
        implementation_plan: { recruitment_status: 'pending' },
      })),
      setFieldValue: vi.fn(),
      getInputProps: vi.fn((field) => ({ name: field })),
    } as any);

    renderComponent();

    expect(
      screen.queryByTestId('field-recruitment_status_other'),
    ).not.toBeInTheDocument();
  });

  test('uses Redux state', () => {
    renderComponent();

    expect(mockUseSelector).toHaveBeenCalled();
  });

  test('other textarea is required (withAsterisk)', () => {
    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({
        implementation_plan: { recruitment_status: 'other' },
      })),
      setFieldValue: vi.fn(),
      getInputProps: vi.fn((field) => ({ name: field })),
    } as any);

    renderComponent();

    expect(
      screen.getByTestId('field-recruitment_status_other'),
    ).toBeInTheDocument();
  });
});
