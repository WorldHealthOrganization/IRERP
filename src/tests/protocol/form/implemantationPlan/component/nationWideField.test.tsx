// NationwideField.test.tsx
import { TestProvider } from '@/tests/component/TestProvider';
import NationwideField from '@pages/auth/protocols/forms/components/implementationPlanComponents/nationwideField';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi, type Mock } from 'vitest';

// Mock dependencies
vi.mock('react-redux', async () => {
  const actual =
    await vi.importActual<typeof import('react-redux')>('react-redux');
  return { ...actual, useSelector: vi.fn() };
});

vi.mock('@pages/auth/protocols/contexts/protocolFormContext', () => ({
  default: { useProtocolFormContext: vi.fn() },
}));

vi.mock('@hooks/useFetch', () => ({
  default: vi.fn(),
}));

vi.mock('@hooks/useTranslation', () => ({
  default: () => ({ t: (key: string) => key }),
}));

vi.mock('@components/Form/ReduxFormField', () => ({
  default: (props: any) => (
    <div data-testid="redux-form-field">
      <div data-testid="field-type">{props.type}</div>
      <div data-testid="field-reference">{props.reference}</div>
      <div data-testid="field-label">{props.label?.props?.tkey}</div>
      {props.data && (
        <div data-testid="field-data">
          {props.data.map((item: any) => (
            <div key={item.value} data-testid={`option-${item.value}`}>
              {item.value}
            </div>
          ))}
        </div>
      )}
    </div>
  ),
}));

vi.mock('@components/Translation', () => ({
  default: ({ tkey }: any) => <span data-testid="translation">{tkey}</span>,
}));

vi.mock('@tabler/icons-react', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@tabler/icons-react')>()),
  IconCheck: () => <span data-testid="check-icon">✓</span>,
}));

const { useSelector } = await import('react-redux');
const useProtocolFormContext = (
  await import('@pages/auth/protocols/contexts/protocolFormContext')
).default.useProtocolFormContext;
const useFetch = (await import('@hooks/useFetch')).default;

const mockUseSelector = useSelector as unknown as Mock;
const mockUseProtocolFormContext = useProtocolFormContext as unknown as Mock;
const mockUseFetch = useFetch as unknown as Mock;

describe('NationwideField', () => {
  const fieldReferences = () =>
    screen.getAllByTestId('field-reference').map((el) => el.textContent);

  const mockForm = {
    getValues: vi.fn(),
    getInputProps: vi.fn((field) => ({ name: field })),
    setFieldValue: vi.fn(),
    watch: vi.fn(),
  };

  const mockProvinceData = {
    data: {
      data: {
        results: [
          { id: 1, name: 'California' },
          { id: 2, name: 'Texas' },
          { id: 3, name: 'New York' },
        ],
      },
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();

    mockUseSelector.mockReturnValue({
      form: { implementation_plan: {} },
    });

    mockUseProtocolFormContext.mockReturnValue(mockForm as any);

    mockUseFetch.mockReturnValue({
      data: mockProvinceData,
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    } as any);
  });

  const renderComponent = (implementationPlanValues = {}) => {
    mockForm.getValues.mockReturnValue({
      implementation_plan: {
        research_countries: ['US'],
        nationwide_site: 'particular_province',
        provinces: [],
        ...implementationPlanValues,
      },
    });

    return render(
      <TestProvider>
        <NationwideField />
      </TestProvider>,
    );
  };

  test('renders all three nationwide site options', () => {
    renderComponent();

    expect(screen.getByTestId('option-nationwide')).toBeInTheDocument();
    expect(screen.getByTestId('option-nationwide_random')).toBeInTheDocument();
    expect(
      screen.getByTestId('option-particular_province'),
    ).toBeInTheDocument();
  });

  test('does not render province field when nationwide_site is "nationwide"', () => {
    renderComponent({ nationwide_site: 'nationwide' });

    expect(fieldReferences()).toContain('nationwide_site');
    expect(fieldReferences()).not.toContain('provinces');
  });

  test('renders province field when nationwide_site is "nationwide_random"', () => {
    renderComponent({ nationwide_site: 'nationwide_random' });

    expect(fieldReferences()).toContain('provinces');
  });

  test('renders province field when nationwide_site is "particular_province"', () => {
    renderComponent({ nationwide_site: 'particular_province' });

    expect(fieldReferences()).toContain('provinces');
  });

  test('province field is multi-select type', () => {
    renderComponent({ nationwide_site: 'particular_province' });

    const fields = screen.getAllByTestId('field-type');
    expect(fields[1]).toHaveTextContent('multi-select');
  });

  test('fetches provinces when country is selected', () => {
    renderComponent({ research_countries: ['US'] });

    expect(mockUseFetch).toHaveBeenCalledWith(
      '/states/',
      'get',
      { enabled: true },
      'country_id=US&limit=all',
    );
  });

  test('clears provinces when nationwide_site changes to nationwide', () => {
    const mockSetFieldValue = vi.fn();
    mockUseProtocolFormContext.mockReturnValue({
      ...mockForm,
      setFieldValue: mockSetFieldValue,
    } as any);

    renderComponent({ nationwide_site: 'nationwide' });

    // Verify that watch is set up to clear provinces
    expect(mockForm.watch).toHaveBeenCalledWith(
      'implementation_plan.nationwide_site',
      expect.any(Function),
    );

    // Simulate the watch callback
    const watchCallback = mockForm.watch.mock.calls[0][1];
    watchCallback({ value: 'nationwide' });

    expect(mockSetFieldValue).toHaveBeenCalledWith(
      'implementation_plan.provinces',
      [],
    );
  });
});
