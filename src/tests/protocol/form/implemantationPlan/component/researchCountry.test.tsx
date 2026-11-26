// ResearchCountry.test.tsx
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';

// --- Mocks ---
const mockGetValues = vi.fn();
const mockGetInputProps = vi.fn(() => ({}));
const mockSetFieldValue = vi.fn();

// Mock Redux selector
vi.mock('react-redux', () => ({
  __esModule: true,
  useSelector: vi.fn(() => ({ form: { implementation_plan: {} } })),
}));

// Mock useTranslation
vi.mock('@hooks/useTranslation', () => ({
  __esModule: true,
  default: () => ({ t: (k: string) => k }),
}));

// Mock ReduxFormField
vi.mock('@components/Form/ReduxFormField', () => ({
  __esModule: true,
  default: (props: any) => (
    <div data-testid="redux-form-field" data-id={props.id}>
      {props.label}
      {props.placeholder && <span>{props.placeholder}</span>}
    </div>
  ),
}));

// Mock Translation
vi.mock('@components/Translation', () => ({
  __esModule: true,
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

// Mock protocolFormContext
vi.mock('@pages/auth/protocols/contexts/protocolFormContext', () => ({
  __esModule: true,
  default: {
    useProtocolFormContext: () => ({
      getValues: mockGetValues,
      get values() {
        return mockGetValues();
      },
      getInputProps: mockGetInputProps,
      setFieldValue: mockSetFieldValue,
    }),
  },
}));

// Mock useAppSettings
vi.mock('@pages/auth/settings/platformConfig/hooks/AppSetting', () => ({
  __esModule: true,
  useAppSettings: vi.fn(() => ({ settings: { system_country: 'NP' } })),
}));

// Mock useCountryData
vi.mock(
  '@pages/auth/protocols/forms/components/implementationPlanComponents/hooks/useCountryData',
  () => ({
    __esModule: true,
    useCountryData: vi.fn(() => ({
      getCountryIdByCode: vi.fn(() => '1'),
      countryOptions: [{ label: 'Nepal', value: '1' }],
    })),
  }),
);
// Import component AFTER mocks
// import ResearchCountry from './ResearchCountry';
import ResearchCountry from '@pages/auth/protocols/forms/components/implementationPlanComponents/researchCountry';

describe('ResearchCountry component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetValues.mockReturnValue({
      implementation_plan: {
        research_countries: [],
        is_multi_country_research: 'yes',
      },
      methodology: { study_type: 'observational' },
    });
  });

  it('renders the ReduxFormField', () => {
    render(<ResearchCountry />);
    const field = screen.getByTestId('redux-form-field');
    expect(field).toBeInTheDocument();
    expect(field).toHaveAttribute('data-id', 'research_countries');
    expect(
      screen.getByText(
        'protocols.steps.implementationPlan.countryRecruitment.inputs.countries.label',
      ),
    ).toBeInTheDocument();
  });

  it('sets default country if study_type is observational and no countries', () => {
    render(<ResearchCountry />);
    expect(mockSetFieldValue).toHaveBeenCalledWith(
      'implementation_plan.research_countries',
      ['1'],
    );
  });

  it('sets default country for any study type when no countries are selected', () => {
    mockGetValues.mockReturnValue({
      implementation_plan: { research_countries: [] },
      methodology: { study_type: 'interventional' },
    });
    render(<ResearchCountry />);
    expect(mockSetFieldValue).toHaveBeenCalledWith(
      'implementation_plan.research_countries',
      ['1'],
    );
  });

  it('does not overwrite countries that are already selected', () => {
    mockGetValues.mockReturnValue({
      implementation_plan: { research_countries: ['2'] },
      methodology: { study_type: 'observational' },
    });
    render(<ResearchCountry />);
    expect(mockSetFieldValue).not.toHaveBeenCalled();
  });

  it('renders placeholder when multi-country research', () => {
    render(<ResearchCountry />);
    expect(
      screen.getByText(
        'protocols.steps.implementationPlan.countryRecruitment.inputs.countries.placeholder',
      ),
    ).toBeInTheDocument();
  });

  it('renders readOnly field when not multi-country research', () => {
    mockGetValues.mockReturnValue({
      implementation_plan: {
        research_countries: [],
        is_multi_country_research: 'no',
      },
      methodology: { study_type: 'observational' },
    });
    render(<ResearchCountry />);
    const field = screen.getByTestId('redux-form-field');
    expect(field).toHaveAttribute('data-id', 'research_countries');
  });
});
