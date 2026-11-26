// SampleSize.test.tsx
import { selectProtocol } from '@/redux/slices/protocol.slice';
import { TestProvider } from '@/tests/component/TestProvider';
import { render, screen } from '@testing-library/react';
import { useSelector } from 'react-redux';
import { vi, type Mock } from 'vitest';

// ------------------------
// Mocks (declare BEFORE importing the component)
// ------------------------

// Mock Translation component to render the tkey string for easy assertions
vi.mock('@components/Translation', () => ({
  __esModule: true,
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

// Mock useTranslation to return predictable placeholder strings
vi.mock('@hooks/useTranslation', () => ({
  __esModule: true,
  default: () => ({
    t: (k: string) => `translated:${k}`,
  }),
}));

// Mock protocol form context so useProtocolFormContext returns a minimal form object
vi.mock('@pages/auth/protocols/contexts/protocolFormContext', () => ({
  __esModule: true,
  default: {
    useProtocolFormContext: () => ({
      getValues: () => ({ methodology: {} }),
      getInputProps: (name: string) => ({ value: '', name }),
      key: (k: string) => `key:${k}`,
      watch: vi.fn(),
      setFieldValue: vi.fn(),
    }),
  },
}));

// Mock FormGenerator to capture field ids and placeholders for assertions
vi.mock('@components/Form', () => ({
  __esModule: true,
  default: (props: any) => {
    const fieldIds: string[] = [];
    if (Array.isArray(props.fields)) {
      props.fields.forEach((fs: any) => {
        if (Array.isArray(fs.fields)) {
          fs.fields.forEach((f: any) => {
            if (f?.id) fieldIds.push(f.id);
          });
        }
      });
    }
    return (
      <div data-testid="form-generator">
        <div data-testid="field-ids">{fieldIds.join(',')}</div>
        <div data-testid="placeholder-values">
          {Array.isArray(props.fields) &&
            props.fields[0]?.fields?.map((f: any, idx: number) => (
              <div key={idx} data-testid={`placeholder-${f.reference || f.id}`}>
                {f.placeholder}
              </div>
            ))}
        </div>
      </div>
    );
  },
}));

// Mock ReduxFormField so the real comment wiring (which needs route params) is not rendered
vi.mock('@components/Form/ReduxFormField', () => ({
  __esModule: true,
  default: (props: any) => (
    <div data-testid={`redux-form-field-${props.reference}`}>{props.label}</div>
  ),
}));

// Mock ReduxFormGroupField to avoid Mantine/FormProvider complexity and expose label/children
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
        return { form: { methodology: {} } };
      }
      return undefined;
    }),
  };
});

const mockedUseSelector = useSelector as unknown as Mock;

// ------------------------
// Import the component under test AFTER mocks
// ------------------------
import SampleSize from '@pages/auth/protocols/forms/components/methodologyComponents/sampleSize';

// ------------------------
// Tests
// ------------------------
describe('SampleSize', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedUseSelector.mockReturnValue({ form: { methodology: {} } });
  });

  const renderComponent = () =>
    render(
      <TestProvider>
        <SampleSize />
      </TestProvider>,
    );

  it('renders the title translation', () => {
    renderComponent();
    expect(
      screen.getByText('protocols.steps.methodology.sampleSize.title'),
    ).toBeInTheDocument();
  });

  it('renders the description translation', () => {
    renderComponent();
    expect(
      screen.getByText('protocols.steps.methodology.sampleSize.desc'),
    ).toBeInTheDocument();
  });

  it('renders FormGenerator and includes expected field ids', () => {
    renderComponent();
    const fieldIds = screen.getByTestId('field-ids').textContent || '';
    expect(fieldIds).toContain('methodology.sample_size_local');
    expect(fieldIds).toContain('methodology.sample_size_global');
    expect(fieldIds).toContain('methodology.sample_size_justification');
  });

  it('passes placeholders from useTranslation to FormGenerator fields', () => {
    renderComponent();

    expect(
      screen.getByTestId('placeholder-sample_size_local'),
    ).toHaveTextContent(
      'translated:protocols.steps.methodology.sampleSize.inputs.nepalSampleSize.placeholder',
    );
    expect(
      screen.getByTestId('placeholder-sample_size_global'),
    ).toHaveTextContent(
      'translated:protocols.steps.methodology.sampleSize.inputs.globalSampleSize.placeholder',
    );
    expect(
      screen.getByTestId('placeholder-sample_size_justification'),
    ).toHaveTextContent(
      'translated:protocols.steps.methodology.inclusionExclusion.inputs.inclusionCriteria.placeholder',
    );
  });

  it('renders ReduxFormGroupField wrapper and its label', () => {
    renderComponent();
    expect(screen.getByTestId('redux-form-group-field')).toBeInTheDocument();
    expect(screen.getByTestId('redux-form-label')).toBeInTheDocument();
    // label contains translation key rendered by our Translation mock
    expect(
      screen.getByText('protocols.steps.methodology.sampleSize.title'),
    ).toBeInTheDocument();
  });

  it('reads methodology from redux via selectProtocol', () => {
    renderComponent();
    expect(mockedUseSelector).toHaveBeenCalledWith(selectProtocol);
  });
});
