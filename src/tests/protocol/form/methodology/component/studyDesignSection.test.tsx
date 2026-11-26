import type { ReactNode } from 'react';
// StudyDesignSection.test.tsx
import { TestProvider } from '@/tests/component/TestProvider';
import StudyDesignSection from '@pages/auth/protocols/forms/components/methodologyComponents/studyDesignSection';
import { render, screen } from '@testing-library/react';
import { useSelector } from 'react-redux';
import { vi, type Mock } from 'vitest';

// ------------------------
// Mock top-level modules
// ------------------------

// Mock Translation to render tkey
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

// Mock useTranslation to return predictable t()
vi.mock('@hooks/useTranslation', () => ({
  __esModule: true,
  default: () => ({ t: (k: string) => `translated:${k}` }),
}));

// Mock FormGenerator
vi.mock('@components/Form', () => ({
  __esModule: true,
  default: (_props: any) => <div data-testid="form-generator">FORMGEN</div>,
}));

// Mock react-redux useSelector
vi.mock('react-redux', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-redux')>();
  return {
    ...actual,
    useSelector: vi.fn(),
  };
});

const mockedUseSelector = useSelector as unknown as Mock;

// Mock protocolFormContext
const insertListItemSpy = vi.fn();
const setFieldValueSpy = vi.fn();
const watchMock = vi.fn();
vi.mock('@pages/auth/protocols/contexts/protocolFormContext', () => ({
  __esModule: true,
  default: {
    useProtocolFormContext: () => ({
      getValues: () => ({
        methodology: {
          study_design: 'RANDOMIZED',
          study_type: 'interventional',
          is_clinical_trial: 'yes',
          purpose_of_study: [],
        },
      }),
      setFieldValue: setFieldValueSpy,
      watch: watchMock,
      insertListItem: insertListItemSpy,
      getInputProps: (key: string) => ({ value: '', name: key }),
    }),
  },
}));

// Mock useDropdownOptions hook
vi.mock('@hooks/useDropdownOptions', () => ({
  __esModule: true,
  default: () => [[{ value: 'opt1', label: 'Option 1' }], { isLoading: false }],
}));

// ------------------------
// Tests
// ------------------------
describe('StudyDesignSection', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedUseSelector.mockReturnValue({ form: { methodology: {} } });
  });

  const renderComponent = () =>
    render(
      <TestProvider>
        <StudyDesignSection />
      </TestProvider>,
    );

  test('renders title', () => {
    renderComponent();
    expect(
      screen.getByText('protocols.steps.methodology.studyDesign.title'),
    ).toBeInTheDocument();
  });

  test('renders FormGenerator', () => {
    renderComponent();
    expect(screen.getByTestId('form-generator')).toBeInTheDocument();
  });

  test('watch triggers setFieldValue when study_design changes', () => {
    renderComponent();
    // Simulate a watch callback for study_design change
    const callback = watchMock.mock.calls.find(
      (c) => c[0] === 'methodology.study_design',
    )![1];
    expect(callback).toBeDefined();

    callback({ value: 'NON_RANDOMIZED' });
    expect(setFieldValueSpy).toHaveBeenCalledWith(
      'methodology.allocation_concealment',
      null,
    );
    expect(setFieldValueSpy).toHaveBeenCalledWith(
      'methodology.allocation_concealment_other',
      '',
    );
    expect(setFieldValueSpy).toHaveBeenCalledWith(
      'methodology.sequence_generator',
      null,
    );
    expect(setFieldValueSpy).toHaveBeenCalledWith(
      'methodology.sequence_generator_other',
      '',
    );
  });

  test('clears the DDA file when "not applicable" is switched off', () => {
    renderComponent();
    const callback = watchMock.mock.calls.find(
      (c) => c[0] === 'methodology.dda_approved_file_not_applicable',
    )![1];
    expect(callback).toBeDefined();

    callback({ value: false });
    expect(setFieldValueSpy).toHaveBeenCalledWith(
      'methodology.dda_approved_file',
      undefined,
    );
  });
});
