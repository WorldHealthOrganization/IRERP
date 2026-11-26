import { TestProvider } from '@/tests/component/TestProvider';
import ExclusionCriteria from '@pages/auth/protocols/forms/components/methodologyComponents/components/exclusion';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';

vi.mock('@components/Form', () => ({
  __esModule: true,
  default: ({ fields }: any) => (
    <div data-testid="form-generator">
      {fields?.[0]?.fields?.map((f: any) => (
        <div key={f.id} data-testid={`field-${f.id}`}>
          {f.id}
        </div>
      ))}
    </div>
  ),
}));

vi.mock('@pages/auth/protocols/contexts/protocolFormContext', () => ({
  __esModule: true,
  default: {
    useProtocolFormContext: () => ({
      getValues: () => ({
        methodology: {
          exclusive_demographics: '',
        },
      }),
      getInputProps: (key: string) => ({ value: '', name: key }),
    }),
  },
}));

vi.mock('@hooks/useTranslation', () => ({
  __esModule: true,
  default: () => ({ t: (key: string) => key }),
}));

describe('ExclusionCriteria', () => {
  it('renders ExclusionCriteria component', () => {
    render(
      <TestProvider>
        <ExclusionCriteria />
      </TestProvider>,
    );

    expect(screen.getByTestId('form-generator')).toBeInTheDocument();

    expect(
      screen.getByTestId('field-methodology.exclusive_demographics'),
    ).toBeInTheDocument();
  });

  it('renders title and description text', () => {
    render(
      <TestProvider>
        <ExclusionCriteria />
      </TestProvider>,
    );

    expect(
      screen.getByText(
        'protocols.steps.methodology.inclusionExclusion.inputs.exclusionCriteria.title',
      ),
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        'protocols.steps.methodology.inclusionExclusion.inputs.exclusionCriteria.desc',
      ),
    ).toBeInTheDocument();
  });
});
