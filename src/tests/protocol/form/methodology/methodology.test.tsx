import { TestProvider } from '@/tests/component/TestProvider';
import { render, screen } from '@testing-library/react';
import { vi, type Mock } from 'vitest';

vi.mock('react-redux', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-redux')>();
  return {
    ...actual,
    useSelector: vi.fn(() => ({ form: { methodology: {} } })),
  };
});

beforeAll(() => {
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

vi.mock('@components/Translation', () => ({
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

// Latest study type onChange passed to ReduxFormField
let studyTypeOnChange: ((value: string) => void) | undefined;

vi.mock('@components/Form/ReduxFormField', () => ({
  default: (props: any) => {
    studyTypeOnChange = props.onChange;
    return (
      <div data-testid="redux-form-field">
        ReduxFormField-{props.reference}
        <button
          data-testid="redux-form-field-switch"
          onClick={() => props.onChange?.('interventional')}
        >
          Switch to interventional
        </button>
      </div>
    );
  },
}));

vi.mock(
  '@pages/auth/protocols/forms/components/methodologyComponents/studyDesignSection',
  () => ({ default: () => <div data-testid="study-design-section" /> }),
);
vi.mock(
  '@pages/auth/protocols/forms/components/methodologyComponents/RandomizationDetails',
  () => ({ default: () => <div data-testid="randomization-details" /> }),
);
vi.mock(
  '@pages/auth/protocols/forms/components/methodologyComponents/inclusionExclusionCriteria',
  () => ({ default: () => <div data-testid="inclusion-exclusion" /> }),
);
vi.mock(
  '@pages/auth/protocols/forms/components/methodologyComponents/sampleSize',
  () => ({ default: () => <div data-testid="sample-size" /> }),
);
vi.mock(
  '@pages/auth/protocols/forms/components/methodologyComponents/invertionDetails',
  () => ({ default: () => <div data-testid="invertion-details" /> }),
);
vi.mock(
  '@pages/auth/protocols/forms/components/methodologyComponents/primaryOutcome',
  () => ({ default: () => <div data-testid="primary-outcome" /> }),
);
vi.mock(
  '@pages/auth/protocols/forms/components/methodologyComponents/secondaryOutcome',
  () => ({ default: () => <div data-testid="secondary-outcome" /> }),
);

vi.mock(
  '@pages/auth/protocols/forms/components/methodologyComponents/dataDescription',
  () => ({
    DataDescription: () => <div data-testid="data-description" />,
  }),
);

vi.mock(
  '@pages/auth/protocols/forms/components/methodologyComponents/dataMonitoring',
  () => ({ default: () => <div data-testid="data-monitoring" /> }),
);

vi.mock('@pages/auth/settings/platformConfig/hooks/AppSetting', () => ({
  useAppSettings: () => ({ settings: { system_country: 'NP' } }),
}));
vi.mock(
  '@pages/auth/protocols/forms/components/implementationPlanComponents/hooks/useCountryData',
  () => ({ useCountryData: () => ({ getCountryIdByCode: () => 123 }) }),
);

vi.mock(
  '@pages/auth/protocols/forms/components/implementationPlanComponents/utils/institutionAddRemove.utils',
  () => ({
    removeAllInstitutionalFieldExceptFirst: vi.fn(),
  }),
);

const mockSetFieldValue = vi.fn();
let currentGetValuesReturn = { methodology: { study_type: 'observational' } };
const mockGetValues = vi.fn(() => currentGetValuesReturn);
const mockInputOnChange = vi.fn();
const mockGetInputProps = vi.fn(() => ({ onChange: mockInputOnChange }));
const mockWatch = vi.fn();

vi.mock('@pages/auth/protocols/contexts/protocolFormContext', () => ({
  default: {
    useProtocolFormContext: () => ({
      watch: mockWatch,
      setFieldValue: mockSetFieldValue,
      getValues: mockGetValues,
      getInputProps: mockGetInputProps,
    }),
  },
}));

// -----------------------------
// Import react-redux after mocking to get the mocked version
// -----------------------------
import { useSelector } from 'react-redux';
const mockUseSelector = useSelector as unknown as Mock;

// -----------------------------
// Now import the component under test (after mocks are defined)
// -----------------------------
import MethodologyFields from '@pages/auth/protocols/forms/components/methodologyComponents';

// -----------------------------
// Tests
// -----------------------------
describe('MethodologyFields', () => {
  beforeEach(() => {
    // Reset default getValues return
    currentGetValuesReturn = { methodology: { study_type: 'observational' } };

    // Clear all mocks
    vi.clearAllMocks();

    // Reset useSelector to default return value
    mockUseSelector.mockReturnValue({
      form: { methodology: {} },
    });
  });

  const renderComponent = () =>
    render(
      <TestProvider>
        <MethodologyFields />
      </TestProvider>,
    );

  test('renders title and description (translation keys)', () => {
    renderComponent();
    expect(
      screen.getByText('protocols.steps.methodology.title'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('protocols.steps.methodology.desc'),
    ).toBeInTheDocument();
  });

  test('renders ReduxFormField with study_type reference', () => {
    renderComponent();
    expect(screen.getByTestId('redux-form-field')).toHaveTextContent(
      'ReduxFormField-study_type',
    );
    expect(screen.getByTestId('redux-form-field-switch')).toBeInTheDocument();
  });

  test('renders all child sections (except invertion for observational)', () => {
    renderComponent();
    expect(screen.getByTestId('study-design-section')).toBeInTheDocument();
    expect(screen.getByTestId('randomization-details')).toBeInTheDocument();
    expect(screen.getByTestId('inclusion-exclusion')).toBeInTheDocument();
    expect(screen.getByTestId('sample-size')).toBeInTheDocument();
    expect(screen.getByTestId('primary-outcome')).toBeInTheDocument();
    expect(screen.getByTestId('secondary-outcome')).toBeInTheDocument();
    expect(screen.getByTestId('data-description')).toBeInTheDocument();
    expect(screen.getByTestId('data-monitoring')).toBeInTheDocument();

    // InvertionDetails should not appear for observational default
    expect(screen.queryByTestId('invertion-details')).not.toBeInTheDocument();
  });

  test('renders InvertionDetails when study_type is interventional', () => {
    // Set getValues to return interventional before render
    currentGetValuesReturn = { methodology: { study_type: 'interventional' } };

    renderComponent();

    expect(screen.getByTestId('invertion-details')).toBeInTheDocument();
  });

  test('does not watch study_type, so loading a draft keeps its values', () => {
    renderComponent();

    expect(mockWatch).not.toHaveBeenCalledWith(
      'methodology.study_type',
      expect.any(Function),
    );
  });

  test('updates the study type through the field onChange', () => {
    renderComponent();
    studyTypeOnChange!('interventional');
    expect(mockInputOnChange).toHaveBeenCalledWith('interventional');
  });

  test('useSelector is called to get methodology state', () => {
    renderComponent();

    expect(mockUseSelector).toHaveBeenCalled();
  });

  test('can override useSelector return value for specific test', () => {
    // Override for this specific test
    mockUseSelector.mockReturnValue({
      form: { methodology: { study_design: 'custom_design' } },
    });

    renderComponent();

    expect(mockUseSelector).toHaveBeenCalled();
    // You can add more specific assertions here based on the custom return value
  });

  describe('study type change behavior', () => {
    // Simulates the user switching from previousValue to value
    const watchCallback = ({
      value,
      previousValue,
    }: {
      value: string;
      previousValue: string;
    }) => {
      currentGetValuesReturn = { methodology: { study_type: previousValue } };
      studyTypeOnChange!(value);
    };

    beforeEach(() => {
      renderComponent();
    });
    test('clears study_design when study_type changes', () => {
      watchCallback({
        value: 'interventional',
        previousValue: 'observational',
      });

      expect(mockSetFieldValue).toHaveBeenCalledWith(
        'methodology.study_design',
        '',
      );
    });

    test('does not clear study_design when value is same as previous', () => {
      mockSetFieldValue.mockClear();

      watchCallback({ value: 'observational', previousValue: 'observational' });

      // Should not call setFieldValue for study_design when values are the same
      const studyDesignCalls = mockSetFieldValue.mock.calls.filter(
        (call) => call[0] === 'methodology.study_design',
      );
      expect(studyDesignCalls).toHaveLength(0);
    });

    test('sets correct fields when switching to observational', () => {
      watchCallback({
        value: 'observational',
        previousValue: 'interventional',
      });

      expect(mockSetFieldValue).toHaveBeenCalledWith(
        'methodology.masking',
        null,
      );
      expect(mockSetFieldValue).toHaveBeenCalledWith(
        'methodology.trial_phase',
        null,
      );
      expect(mockSetFieldValue).toHaveBeenCalledWith(
        'methodology.is_clinical_trial',
        'no',
      );
      expect(mockSetFieldValue).toHaveBeenCalledWith(
        'implementation_plan.is_multisite',
        'no',
      );
      expect(mockSetFieldValue).toHaveBeenCalledWith(
        'implementation_plan.is_multi_country_research',
        'no',
      );
    });

    test('sets correct fields when switching to interventional', () => {
      watchCallback({
        value: 'interventional',
        previousValue: 'observational',
      });

      expect(mockSetFieldValue).toHaveBeenCalledWith(
        'implementation_plan.is_multi_country_research',
        'yes',
      );
      expect(mockSetFieldValue).toHaveBeenCalledWith(
        'implementation_plan.research_countries',
        [],
      );
    });

    test('does not set observational-specific fields when switching to interventional', () => {
      mockSetFieldValue.mockClear();

      watchCallback({
        value: 'interventional',
        previousValue: 'observational',
      });

      // Should not set masking, trial_phase, etc. for interventional
      expect(mockSetFieldValue).not.toHaveBeenCalledWith(
        'methodology.masking',
        expect.anything(),
      );
      expect(mockSetFieldValue).not.toHaveBeenCalledWith(
        'methodology.trial_phase',
        expect.anything(),
      );
      expect(mockSetFieldValue).not.toHaveBeenCalledWith(
        'methodology.is_clinical_trial',
        expect.anything(),
      );
    });

    test('handles case when homeCountry is not available', () => {
      // Mock useAppSettings to return no system_country
      vi.mock('@pages/auth/settings/platformConfig/hooks/AppSetting', () => ({
        useAppSettings: () => ({ settings: { system_country: null } }),
      }));

      // Re-render to apply the new mock
      const { unmount } = render(
        <TestProvider>
          <MethodologyFields />
        </TestProvider>,
      );

      mockSetFieldValue.mockClear();
      watchCallback({
        value: 'observational',
        previousValue: 'interventional',
      });

      // Should not set research_countries when homeCountry is null
      const researchCountryCalls = mockSetFieldValue.mock.calls.filter(
        (call) => call[0] === 'implementation_plan.research_countries',
      );
      expect(researchCountryCalls).toHaveLength(0);

      unmount();
    });

    test('handles case when getCountryIdByCode returns null', () => {
      // Mock getCountryIdByCode to return null
      vi.mock(
        '@pages/auth/protocols/forms/components/implementationPlanComponents/hooks/useCountryData',
        () => ({ useCountryData: () => ({ getCountryIdByCode: () => null }) }),
      );

      const { unmount } = render(
        <TestProvider>
          <MethodologyFields />
        </TestProvider>,
      );

      mockSetFieldValue.mockClear();
      watchCallback({
        value: 'observational',
        previousValue: 'interventional',
      });

      // Should not set research_countries when getCountryIdByCode returns null
      const researchCountryCalls = mockSetFieldValue.mock.calls.filter(
        (call) => call[0] === 'implementation_plan.research_countries',
      );
      expect(researchCountryCalls).toHaveLength(0);

      unmount();
    });
  });
});
