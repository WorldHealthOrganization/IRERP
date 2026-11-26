import type { ReactNode } from 'react';
// DataDescription.test.tsx
import { selectProtocol } from '@/redux/slices/protocol.slice';
import { TestProvider } from '@/tests/component/TestProvider';
import { DataDescription } from '@pages/auth/protocols/forms/components/methodologyComponents/dataDescription';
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

vi.mock('@components/Form/ReduxFormField', () => ({
  __esModule: true,
  default: (props: any) => (
    <div data-testid={`redux-form-field-${props.reference}`}>
      <div data-testid={`label-${props.reference}`}>{props.label}</div>
      <div data-testid={`desc-${props.reference}`}>{props.description}</div>
      <div data-testid={`placeholder-${props.reference}`}>
        {props.placeholder as string}
      </div>
    </div>
  ),
}));

vi.mock('@pages/auth/protocols/contexts/protocolFormContext', () => ({
  __esModule: true,
  default: {
    useProtocolFormContext: () => ({
      getValues: () => ({ methodology: {} }),
      key: (k: string) => `key:${k}`,
      getInputProps: (name: string) => ({ value: '', name }),
      watch: vi.fn(),
      setFieldValue: vi.fn(),
    }),
  },
}));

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

describe('DataDescription', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  function renderComponent() {
    return render(
      <TestProvider>
        <DataDescription />
      </TestProvider>,
    );
  }

  it('renders three ReduxFormField blocks for data_collection, data_analysis and data_management', () => {
    renderComponent();

    expect(
      screen.getByTestId('redux-form-field-data_collection'),
    ).toBeInTheDocument();
    expect(
      screen.getByTestId('redux-form-field-data_analysis'),
    ).toBeInTheDocument();
    expect(
      screen.getByTestId('redux-form-field-data_management'),
    ).toBeInTheDocument();
  });

  it('renders labels and descriptions using Translation tkeys', () => {
    renderComponent();

    expect(
      screen.getByText(
        'protocols.steps.methodology.dataDescription.dataCollection.label',
      ),
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        'protocols.steps.methodology.dataDescription.dataAnalysis.label',
      ),
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        'protocols.steps.methodology.dataDescription.dataManagement.label',
      ),
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        'protocols.steps.methodology.dataDescription.dataCollection.desc',
      ),
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        'protocols.steps.methodology.dataDescription.dataAnalysis.desc',
      ),
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        'protocols.steps.methodology.dataDescription.dataManagement.desc',
      ),
    ).toBeInTheDocument();
  });

  it('passes placeholder from useTranslation.t to ReduxFormField', () => {
    renderComponent();

    expect(screen.getByTestId('placeholder-data_collection')).toHaveTextContent(
      'translated:protocols.steps.methodology.dataDescription.limitation.placeholder',
    );

    expect(screen.getByTestId('placeholder-data_analysis')).toHaveTextContent(
      'translated:protocols.steps.methodology.dataDescription.limitation.placeholder',
    );

    expect(screen.getByTestId('placeholder-data_management')).toHaveTextContent(
      'translated:protocols.steps.methodology.dataDescription.limitation.placeholder',
    );
  });
});
