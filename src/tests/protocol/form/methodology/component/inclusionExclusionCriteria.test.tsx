// InclusionExclusionCriteria.test.tsx
import { selectProtocol } from '@/redux/slices/protocol.slice';
import { TestProvider } from '@/tests/component/TestProvider';
import { render, screen } from '@testing-library/react';
import { useSelector } from 'react-redux';
import { vi, type Mock } from 'vitest';

vi.mock('@components/Translation', () => ({
  __esModule: true,
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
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

vi.mock(
  '@pages/auth/protocols/forms/components/methodologyComponents/components/inclusion',
  () => ({
    __esModule: true,
    default: () => (
      <div data-testid="inclusion-criteria">InclusionCriteria</div>
    ),
  }),
);

vi.mock(
  '@pages/auth/protocols/forms/components/methodologyComponents/components/exclusion',
  () => ({
    __esModule: true,
    default: () => (
      <div data-testid="exclusion-criteria">ExclusionCriteria</div>
    ),
  }),
);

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

import InclusionExclusionCriteria from '@pages/auth/protocols/forms/components/methodologyComponents/inclusionExclusionCriteria';

describe('InclusionExclusionCriteria', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedUseSelector.mockReturnValue({ form: { methodology: {} } });
  });

  const renderComponent = () =>
    render(
      <TestProvider>
        <InclusionExclusionCriteria />
      </TestProvider>,
    );

  it('renders the label translation', () => {
    renderComponent();

    expect(
      screen.getByText(
        'protocols.steps.methodology.inclusionExclusion.inputs.inclusionCriteria.title',
      ),
    ).toBeInTheDocument();
  });

  it('renders InclusionCriteria and ExclusionCriteria children', () => {
    renderComponent();

    expect(screen.getByTestId('inclusion-criteria')).toBeInTheDocument();
    expect(screen.getByTestId('exclusion-criteria')).toBeInTheDocument();
  });

  it('renders ReduxFormGroupField and passes children', () => {
    renderComponent();

    expect(screen.getByTestId('redux-form-group-field')).toBeInTheDocument();
    expect(screen.getByTestId('redux-form-label')).toBeInTheDocument();
    expect(screen.getByTestId('redux-form-children')).toBeInTheDocument();
  });

  it('calls useSelector with selectProtocol', () => {
    renderComponent();
    expect(mockedUseSelector).toHaveBeenCalledWith(selectProtocol);
  });
});
