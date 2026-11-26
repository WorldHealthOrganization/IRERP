import type { ReactNode } from 'react';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import { TestProvider } from '@/tests/component/TestProvider';
import DataMonitoring from '@pages/auth/protocols/forms/components/methodologyComponents/dataMonitoring';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';

vi.mock('@components/Form/ReduxFields/ReduxFormGroupField', () => ({
  __esModule: true,
  default: ({
    label,
    children,
  }: {
    label?: ReactNode;
    children?: ReactNode;
  }) => (
    <div data-testid="redux-form-group-field">
      <div data-testid="redux-form-label">{label}</div>
      <div data-testid="redux-form-children">{children}</div>
    </div>
  ),
}));

vi.mock('@components/Translation', () => ({
  __esModule: true,
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));
vi.mock('@hooks/useTranslation', () => ({
  __esModule: true,
  default: () => ({
    t: (k: string) => `translated:${k}`,
  }),
}));

vi.mock('@pages/auth/protocols/contexts/protocolFormContext', () => {
  return {
    __esModule: true,
    default: {
      useProtocolFormContext: () => ({
        getValues: () => ({ methodology: { has_data_monitoring: 'yes' } }),
        key: (k: string) => `key:${k}`,
        getInputProps: (name: string) => ({ value: '', name }),
        watch: vi.fn(),
        setFieldValue: vi.fn(),
      }),
    },
  };
});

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

vi.mock('@components/Form', () => {
  return {
    __esModule: true,
    default: (props: any) => {
      const hasDynamic =
        Array.isArray(props.fields) &&
        props.fields.some(
          (fs: any) =>
            Array.isArray(fs.fields) &&
            fs.fields.some(
              (f: any) =>
                f.id === 'methodology.data_monitoring_description' ||
                f.reference === 'data_monitoring_description',
            ),
        );

      return (
        <div data-testid="form-generator">
          {hasDynamic ? 'has_dynamic_field:true' : 'has_dynamic_field:false'}
        </div>
      );
    },
  };
});

vi.mock('@components/Form/ReduxFormField', () => {
  return {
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
  };
});

describe('DataMonitoring', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  function renderComponent() {
    return render(
      <TestProvider>
        <DataMonitoring />
      </TestProvider>,
    );
  }

  test('renders the DataMonitoring title translation', () => {
    renderComponent();
    expect(
      screen.getByText(
        'protocols.steps.methodology.dataDescription.dataMonitoring.title',
      ),
    ).toBeInTheDocument();
  });

  test('FormGenerator receives dynamic data_monitoring_description field when has_data_monitoring === "yes"', () => {
    renderComponent();
    // Our mock FormGenerator prints whether it found the dynamic field
    expect(screen.getByTestId('form-generator')).toHaveTextContent(
      'has_dynamic_field:true',
    );
  });

  test('renders limitation_and_bias ReduxFormField with placeholder from useTranslation', () => {
    renderComponent();

    expect(
      screen.getByTestId('placeholder-limitation_and_bias'),
    ).toHaveTextContent(
      'translated:protocols.steps.methodology.dataDescription.limitation.placeholder',
    );
  });
});
