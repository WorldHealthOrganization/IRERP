// InvertionDetails.test.tsx
import { selectProtocol } from '@/redux/slices/protocol.slice';
import { TestProvider } from '@/tests/component/TestProvider';
import { render, screen } from '@testing-library/react';
import { useSelector } from 'react-redux';
import { vi, type Mock } from 'vitest';

// ------------------------
// Mocks & mutable test state
// ------------------------

// We'll keep a mutable object that the mocked form.getValues() will return.
// Change `currentGetValues.methodology.study_design` in tests to toggle the conditional field.
let currentGetValues = {
  methodology: {
    study_design: 'randomized_parallel_group_active_controlled_trial',
  },
};

// Mock protocolFormContext so useProtocolFormContext returns a form object using currentGetValues
vi.mock('@pages/auth/protocols/contexts/protocolFormContext', () => ({
  __esModule: true,
  default: {
    useProtocolFormContext: () => ({
      getValues: () => currentGetValues,
      getInputProps: (name: string) => ({ value: '', name }),
      key: (k: string) => `key:${k}`,
      watch: vi.fn(),
      setFieldValue: vi.fn(),
    }),
  },
}));

// Mock useTranslation to produce predictable placeholders/strings
vi.mock('@hooks/useTranslation', () => ({
  __esModule: true,
  default: () => ({
    t: (k: string) => `translated:${k}`,
  }),
}));

// Mock Translation component to simply render tkey
vi.mock('@components/Translation', () => ({
  __esModule: true,
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

// Mock ReduxFormField to render label/description/placeholder for assertions.
// It will render test ids based on the "reference" prop.
vi.mock('@components/Form/ReduxFormField', () => ({
  __esModule: true,
  default: (props: any) => (
    <div data-testid={`redux-form-field-${props.reference}`}>
      <div data-testid={`label-${props.reference}`}>{props.label}</div>
      <div data-testid={`desc-${props.reference}`}>{props.description}</div>
      <div data-testid={`placeholder-${props.reference}`}>
        {props.placeholder}
      </div>
    </div>
  ),
}));

// Mock ReduxFormGroupField to avoid Mantine/FormProvider complexity
vi.mock('@components/Form/ReduxFields/ReduxFormGroupField', () => ({
  __esModule: true,
  default: (props: any) => (
    <div data-testid="redux-form-group-field">
      <div data-testid="redux-form-label">{props.label}</div>
      <div data-testid="redux-form-children">{props.children}</div>
    </div>
  ),
}));

// Mock react-redux useSelector to return a predictable protocol slice
vi.mock('react-redux', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-redux')>();
  return {
    ...actual,
    useSelector: vi.fn((selector: any) => {
      if (selector === selectProtocol) {
        // keep methodology in sync with currentGetValues so component gets a reduxState
        return { form: { methodology: currentGetValues.methodology } };
      }
      return undefined;
    }),
  };
});

const mockedUseSelector = useSelector as unknown as Mock;

// ------------------------
// Import component under test AFTER mocks
// ------------------------
import InvertionDetails from '@pages/auth/protocols/forms/components/methodologyComponents/invertionDetails';

// ------------------------
// Tests
// ------------------------
describe('InvertionDetails', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // default: include study design that triggers control arm description field
    currentGetValues = {
      methodology: {
        study_design: 'randomized_parallel_group_active_controlled_trial',
      },
    };
    mockedUseSelector.mockReturnValue({
      form: { methodology: currentGetValues.methodology },
    });
  });

  const renderComponent = () =>
    render(
      <TestProvider>
        <InvertionDetails />
      </TestProvider>,
    );

  it('renders group label and the two main ReduxFormField fields', () => {
    renderComponent();

    // Group wrapper exists
    expect(screen.getByTestId('redux-form-group-field')).toBeInTheDocument();
    // intervention_name field
    expect(
      screen.getByTestId('redux-form-field-intervention_name'),
    ).toBeInTheDocument();
    // intervention_description field
    expect(
      screen.getByTestId('redux-form-field-intervention_description'),
    ).toBeInTheDocument();
  });

  it('renders the conditional intervention_control_arm_desc when study design is in list', () => {
    // default study_design is in list (set in beforeEach)
    renderComponent();

    expect(
      screen.getByTestId('redux-form-field-intervention_control_arm_desc'),
    ).toBeInTheDocument();
  });

  it('does NOT render the conditional control arm field when study design is not in list', () => {
    // change study design to something not in descVisbility
    currentGetValues = { methodology: { study_design: 'some_other_design' } };
    mockedUseSelector.mockReturnValue({
      form: { methodology: currentGetValues.methodology },
    });

    renderComponent();

    expect(
      screen.queryByTestId('redux-form-field-intervention_control_arm_desc'),
    ).not.toBeInTheDocument();
  });

  it('renders placeholders from useTranslation.t for each field', () => {
    renderComponent();

    expect(
      screen.getByTestId('placeholder-intervention_name'),
    ).toHaveTextContent(
      'translated:protocols.steps.methodology.invertionDetails.inputs.invertionName.label',
    );

    expect(
      screen.getByTestId('placeholder-intervention_description'),
    ).toHaveTextContent(
      'translated:protocols.steps.methodology.invertionDetails.inputs.invertionDesc.placeholder',
    );

    // conditional placeholder should appear by default (study_design in list)
    expect(
      screen.getByTestId('placeholder-intervention_control_arm_desc'),
    ).toHaveTextContent(
      'translated:protocols.steps.methodology.invertionDetails.inputs.controlArmDesc.placeholder',
    );
  });

  it('renders label and description translation keys for fields', () => {
    renderComponent();

    // Labels (rendered by Translation mock)
    expect(
      screen.getByText(
        'protocols.steps.methodology.invertionDetails.inputs.invertionName.label',
      ),
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        'protocols.steps.methodology.invertionDetails.inputs.invertionDesc.label',
      ),
    ).toBeInTheDocument();

    // Description keys
    expect(
      screen.getByText(
        'protocols.steps.methodology.invertionDetails.inputs.invertionName.desc',
      ),
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        'protocols.steps.methodology.invertionDetails.inputs.invertionDesc.desc',
      ),
    ).toBeInTheDocument();
  });
});
