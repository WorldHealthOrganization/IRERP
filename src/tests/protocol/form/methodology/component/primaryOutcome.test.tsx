import { selectProtocol } from '@/redux/slices/protocol.slice';
import { TestProvider } from '@/tests/component/TestProvider';
import { render, screen } from '@testing-library/react';
import { useSelector } from 'react-redux';
import { vi, type Mock } from 'vitest';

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

vi.mock('@pages/auth/protocols/contexts/protocolFormContext', () => ({
  __esModule: true,
  default: {
    useProtocolFormContext: () => ({
      getValues: () => ({}),
      getInputProps: (name: string) => ({ value: '', name }),
      key: (k: string) => `key:${k}`,
      watch: vi.fn(),
      setFieldValue: vi.fn(),
    }),
  },
}));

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

vi.mock('@components/Form/ReduxFields/ReduxFormGroupField', () => ({
  __esModule: true,
  default: (props: any) => (
    <div data-testid="redux-form-group-field">
      <div data-testid="redux-form-label">{props.label}</div>
      <div data-testid="redux-form-children">{props.children}</div>
    </div>
  ),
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

const mockedUseSelector = useSelector as unknown as Mock;

import PrimaryOutcome from '@pages/auth/protocols/forms/components/methodologyComponents/primaryOutcome';

describe('PrimaryOutcome', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedUseSelector.mockReturnValue({ form: { methodology: {} } });
  });

  const renderComponent = () =>
    render(
      <TestProvider>
        <PrimaryOutcome />
      </TestProvider>,
    );

  it('renders the group label (title translation key)', () => {
    renderComponent();
    expect(
      screen.getByText('protocols.steps.methodology.primaryOutcome.title'),
    ).toBeInTheDocument();
  });

  it('renders FormGenerator and includes expected field ids', () => {
    renderComponent();

    const fieldIds = screen.getByTestId('field-ids').textContent || '';
    expect(fieldIds).toContain('methodology.primary_outcome.name');
    expect(fieldIds).toContain('methodology.primary_outcome.metric');
    expect(fieldIds).toContain('methodology.primary_outcome.time_frame');
  });

  it('passes placeholders from useTranslation to FormGenerator fields', () => {
    renderComponent();

    expect(
      screen.getByTestId('placeholder-primary_outcome.name'),
    ).toHaveTextContent(
      'translated:protocols.steps.methodology.primaryOutcome.inputs.name.placeholder',
    );
    expect(
      screen.getByTestId('placeholder-primary_outcome.metric'),
    ).toHaveTextContent(
      'translated:protocols.steps.methodology.primaryOutcome.inputs.metric.placeholder',
    );
    expect(
      screen.getByTestId('placeholder-primary_outcome.time_frame'),
    ).toHaveTextContent(
      'translated:protocols.steps.methodology.primaryOutcome.inputs.timePoint.placeholder',
    );
  });

  it('renders the ReduxFormGroupField wrapper and its label', () => {
    renderComponent();

    expect(screen.getByTestId('redux-form-group-field')).toBeInTheDocument();
    expect(screen.getByTestId('redux-form-label')).toBeInTheDocument();
    expect(
      screen.getByText('protocols.steps.methodology.primaryOutcome.title'),
    ).toBeInTheDocument();
  });
});
