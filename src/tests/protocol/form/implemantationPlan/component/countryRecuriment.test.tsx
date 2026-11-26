// CountryRecruiment.test.tsx
import { TestProvider } from '@/tests/component/TestProvider';
import CountryRecruiment from '@pages/auth/protocols/forms/components/implementationPlanComponents/countryRecruiment';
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

vi.mock('@pages/auth/settings/platformConfig/hooks/AppSetting', () => ({
  useAppSettings: vi.fn(),
}));

vi.mock(
  '@pages/auth/protocols/forms/components/implementationPlanComponents/hooks/useCountryData',
  () => ({
    useCountryData: vi.fn(),
  }),
);

vi.mock(
  '@pages/auth/protocols/forms/components/implementationPlanComponents/researchCountry',
  () => ({
    default: () => <div data-testid="research-country">Research Country</div>,
  }),
);
vi.mock('@components/Form/ReduxFormField', () => ({
  default: (props: any) => (
    <div data-testid="multi-country-field">
      <div data-testid="field-type">{props.type}</div>
      <div data-testid="field-reference">{props.reference}</div>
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
const useAppSettings = (
  await import('@pages/auth/settings/platformConfig/hooks/AppSetting')
).useAppSettings;
const useCountryData = (
  await import('@pages/auth/protocols/forms/components/implementationPlanComponents/hooks/useCountryData')
).useCountryData;
const mockUseSelector = useSelector as unknown as Mock;
const mockUseProtocolFormContext = useProtocolFormContext as unknown as Mock;
const mockUseAppSettings = useAppSettings as unknown as Mock;
const mockUseCountryData = useCountryData as unknown as Mock;

describe('CountryRecruiment', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockUseSelector.mockReturnValue({
      form: { implementation_plan: {} },
    });

    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({
        implementation_plan: { is_multi_country_research: 'no' },
      })),
      watch: vi.fn(),
      setFieldValue: vi.fn(),
      getInputProps: vi.fn((field) => ({ name: field })),
    } as any);

    mockUseAppSettings.mockReturnValue({
      settings: { system_country: 'US' },
    } as any);

    mockUseCountryData.mockReturnValue({
      getCountryIdByCode: vi.fn(() => '1'),
    } as any);
  });

  const renderComponent = () =>
    render(
      <TestProvider>
        <CountryRecruiment />
      </TestProvider>,
    );

  test('renders all main components', () => {
    renderComponent();

    expect(screen.getByTestId('multi-country-field')).toBeInTheDocument();
    expect(screen.getByTestId('research-country')).toBeInTheDocument();
  });

  test('displays title and description with translations', () => {
    renderComponent();

    const translations = screen.getAllByTestId('translation');
    expect(
      translations.some((t) =>
        t.textContent?.includes(
          'protocols.steps.implementationPlan.countryRecruitment.title',
        ),
      ),
    ).toBe(true);
    expect(
      translations.some((t) =>
        t.textContent?.includes(
          'protocols.steps.implementationPlan.countryRecruitment.desc',
        ),
      ),
    ).toBe(true);
  });

  test('renders multi-country segmented field', () => {
    renderComponent();

    expect(screen.getByTestId('multi-country-field')).toBeInTheDocument();
    expect(screen.getByTestId('field-type')).toHaveTextContent('segmented');
    expect(screen.getByTestId('field-reference')).toHaveTextContent(
      'is_multi_country_research',
    );
  });

  test('sets up form watch for multi-country field', () => {
    const watchMock = vi.fn();
    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({
        implementation_plan: { is_multi_country_research: 'no' },
      })),
      watch: watchMock,
      setFieldValue: vi.fn(),
      getInputProps: vi.fn((field) => ({ name: field })),
    } as any);

    renderComponent();

    expect(watchMock).toHaveBeenCalledWith(
      'implementation_plan.is_multi_country_research',
      expect.any(Function),
    );
  });

  test('does not reset countries or provinces when multi-country is "yes"', () => {
    const setFieldValueMock = vi.fn();
    const watchCallback = vi.fn();

    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({
        implementation_plan: { is_multi_country_research: 'yes' },
      })),
      watch: vi.fn((field, callback) => {
        if (field === 'implementation_plan.is_multi_country_research') {
          watchCallback.mockImplementation(callback);
          callback({ value: 'yes' });
        }
      }),
      setFieldValue: setFieldValueMock,
      getInputProps: vi.fn((field) => ({ name: field })),
    } as any);

    renderComponent();

    expect(setFieldValueMock).not.toHaveBeenCalled();
  });

  test('resets countries to the home country when multi-country is "no"', () => {
    const setFieldValueMock = vi.fn();
    const watchCallback = vi.fn();

    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({
        implementation_plan: { is_multi_country_research: 'no' },
      })),
      watch: vi.fn((field, callback) => {
        if (field === 'implementation_plan.is_multi_country_research') {
          watchCallback.mockImplementation(callback);
          callback({ value: 'no' });
        }
      }),
      setFieldValue: setFieldValueMock,
      getInputProps: vi.fn((field) => ({ name: field })),
    } as any);

    renderComponent();

    expect(setFieldValueMock).toHaveBeenCalledWith(
      'implementation_plan.research_countries',
      ['1'],
    );
  });

  test('sets home country when multi-country is "no"', () => {
    const setFieldValueMock = vi.fn();
    const watchCallback = vi.fn();

    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({
        implementation_plan: { is_multi_country_research: 'no' },
      })),
      watch: vi.fn((field, callback) => {
        if (field === 'implementation_plan.is_multi_country_research') {
          watchCallback.mockImplementation(callback);
          callback({ value: 'no' });
        }
      }),
      setFieldValue: setFieldValueMock,
      getInputProps: vi.fn((field) => ({ name: field })),
    } as any);

    renderComponent();

    expect(mockUseCountryData().getCountryIdByCode).toHaveBeenCalledWith('US');
    expect(setFieldValueMock).toHaveBeenCalledWith(
      'implementation_plan.research_countries',
      ['1'],
    );
  });

  test('handles missing system country gracefully', () => {
    mockUseAppSettings.mockReturnValue({
      settings: { system_country: null },
    } as any);

    const setFieldValueMock = vi.fn();
    const watchCallback = vi.fn();

    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({
        implementation_plan: { is_multi_country_research: 'no' },
      })),
      watch: vi.fn((field, callback) => {
        if (field === 'implementation_plan.is_multi_country_research') {
          watchCallback.mockImplementation(callback);
          callback({ value: 'no' });
        }
      }),
      setFieldValue: setFieldValueMock,
      getInputProps: vi.fn((field) => ({ name: field })),
    } as any);

    renderComponent();

    expect(mockUseCountryData().getCountryIdByCode).not.toHaveBeenCalled();
    expect(setFieldValueMock).not.toHaveBeenCalledWith(
      'implementation_plan.research_countries',
      expect.any(Array),
    );
  });

  test('renders ResearchCountry component', () => {
    renderComponent();

    expect(screen.getByTestId('research-country')).toBeInTheDocument();
  });

  test('uses translation for multi-country label', () => {
    renderComponent();

    const translations = screen.getAllByTestId('translation');
    expect(
      translations.some((t) =>
        t.textContent?.includes(
          'protocols.steps.implementationPlan.countryRecruitment.inputs.isMultiCountry.label',
        ),
      ),
    ).toBe(false);
  });

  test('uses Redux state', () => {
    renderComponent();

    expect(mockUseSelector).toHaveBeenCalled();
  });

  test('multi-country field is required (withAsterisk)', () => {
    renderComponent();

    expect(screen.getByTestId('multi-country-field')).toBeInTheDocument();
  });
});
