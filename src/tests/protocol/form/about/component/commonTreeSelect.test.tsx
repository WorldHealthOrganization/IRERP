import { TestProvider } from '@/tests/component/TestProvider';
import CommonTreeSelect from '@pages/auth/protocols/forms/components/aboutYourResearchComponents/CommonTreeSelect';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

vi.mock('@hooks/useTranslation', () => ({
  __esModule: true,
  default: (_opts?: any) => {
    return {
      t: (k: string) => k,
    };
  },
}));

let dropdownMockReturn: any = {
  data: { data: { results: [] } },
  isLoading: false,
};
vi.mock('@hooks/useDropdownOptions', () => ({
  __esModule: true,
  default: () => [null, dropdownMockReturn],
}));

vi.mock('@components/Form/ReduxFormField', () => ({
  __esModule: true,
  default: (props: any) => {
    return (
      <div data-testid={`redux-field-${props.reference || 'unknown'}`}>
        <div data-testid="label">{String(props.label ?? '')}</div>
        {props.loading ? <div data-testid="loading">loading</div> : null}
        {props.placeholder ? (
          <div data-testid="placeholder">{String(props.placeholder)}</div>
        ) : null}
        {props.data ? (
          <div data-testid="data-json">{JSON.stringify(props.data)}</div>
        ) : null}
      </div>
    );
  },
}));

// mock protocol form context with a simple form object
const getInputPropsSpy = vi.fn((path: string) => ({ value: '', name: path }));
const formKeySpy = vi.fn((p: string) => `key:${p}`);
vi.mock('@pages/auth/protocols/contexts/protocolFormContext', () => ({
  __esModule: true,
  default: {
    useProtocolFormContext: () => ({
      getValues: () => ({
        about: {
          health_conditions_not_applicable: false,
          health_conditions: [],
          procedure_coding_not_applicable: false,
          procedure_coding: [],
        },
      }),
      getInputProps: getInputPropsSpy,
      key: formKeySpy,
      watch: vi.fn(),
      setFieldValue: vi.fn(),
    }),
  },
}));

describe('CommonTreeSelect', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    dropdownMockReturn = {
      data: { data: { results: [] } },
      isLoading: false,
    };
    getInputPropsSpy.mockClear();
    formKeySpy.mockClear();
  });

  const renderComponent = (field: 'health-condition' | 'procedure-coding') =>
    render(
      <TestProvider>
        <MemoryRouter>
          <CommonTreeSelect field={field} />
        </MemoryRouter>
      </TestProvider>,
    );

  it('renders health-condition labels and placeholder', () => {
    renderComponent('health-condition');

    expect(screen.getByText('healthConditionStudy.label')).toBeInTheDocument();

    expect(
      screen.getByTestId('redux-field-health_conditions_not_applicable'),
    ).toBeInTheDocument();

    expect(getInputPropsSpy).toHaveBeenCalledWith(
      'about.health_conditions_not_applicable',
      { type: 'checkbox' },
    );
    expect(getInputPropsSpy).toHaveBeenCalledWith('about.health_conditions');
  });

  it('renders procedure-coding labels and placeholder', () => {
    renderComponent('procedure-coding');

    expect(screen.getByText('procedureCoding.label')).toBeInTheDocument();

    expect(
      screen.getByTestId('redux-field-procedure_coding_not_applicable'),
    ).toBeInTheDocument();

    expect(getInputPropsSpy).toHaveBeenCalledWith(
      'about.procedure_coding_not_applicable',
      { type: 'checkbox' },
    );
    expect(getInputPropsSpy).toHaveBeenCalledWith('about.procedure_coding');
  });

  it('passes loading state from useDropdownOptions to ReduxFormField', () => {
    dropdownMockReturn = {
      data: { data: { results: [] } },
      isLoading: true,
    };
    renderComponent('health-condition');

    expect(screen.getByTestId('loading')).toBeInTheDocument();
  });

  it('converts dropdown data to tree nodes and passes to ReduxFormField as data prop', () => {
    dropdownMockReturn = {
      data: {
        data: {
          results: [
            {
              id: 10,
              value: 'Parent',
              children: [
                { id: 11, value: 'Child A', children: [] },
                {
                  id: 12,
                  value: 'Child B',
                  children: [{ id: 13, value: 'Grandchild', children: [] }],
                },
              ],
            },
          ],
        },
      },
      isLoading: false,
    };

    renderComponent('health-condition');

    const dataJson = screen.getByTestId('data-json').textContent || '';
    const parsed = JSON.parse(dataJson);

    expect(parsed[0].key).toBe('10');
    expect(parsed[0].title).toBe('Parent');

    expect(parsed[0].children[0].key).toBe('11');
    expect(parsed[0].children[1].children[0].key).toBe('13');
  });
});
