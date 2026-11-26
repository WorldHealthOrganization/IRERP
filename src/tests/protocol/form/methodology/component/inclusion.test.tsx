import { TestProvider } from '@/tests/component/TestProvider';
import InclusionCriteria from '@pages/auth/protocols/forms/components/methodologyComponents/components/inclusion';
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
          inclusion_sex: 'all',
          inclusion_min_age: '',
          inclusion_max_age: '',
          inclusive_demographics: '',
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

describe('InclusionCriteria', () => {
  it('renders InclusionCriteria component', () => {
    render(
      <TestProvider>
        <InclusionCriteria />
      </TestProvider>,
    );

    expect(screen.getByTestId('form-generator')).toBeInTheDocument();

    expect(
      screen.getByTestId('field-methodology.inclusion_sex'),
    ).toBeInTheDocument();
    expect(
      screen.getByTestId('field-methodology.inclusion_min_age'),
    ).toBeInTheDocument();
    expect(
      screen.getByTestId('field-methodology.inclusion_max_age'),
    ).toBeInTheDocument();
    expect(
      screen.getByTestId('field-methodology.inclusive_demographics'),
    ).toBeInTheDocument();
  });
});
