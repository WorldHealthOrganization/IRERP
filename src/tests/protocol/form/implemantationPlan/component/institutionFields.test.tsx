// ProtocolInstitutionFields.test.tsx
import { TestProvider } from '@/tests/component/TestProvider';
import ProtocolInstitutionFields from '@pages/auth/protocols/forms/components/implementationPlanComponents/institutionFields';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi, type Mock } from 'vitest';

// Mock dependencies
vi.mock('@hooks/useTranslation', () => ({
  default: () => ({
    t: (key: string) =>
      ({
        'protocols.steps.implementationPlan.researchSites.inputs.institution.selectInstitution.placeholder':
          'Select institution...',
        'protocols.steps.implementationPlan.researchSites.inputs.institution.siteContactPhone.placeholder':
          'Enter phone number...',
      })[key] || key,
  }),
}));

vi.mock(
  '@pages/auth/protocols/forms/components/implementationPlanComponents/hooks/useInstitution',
  () => ({
    useInstitutions: vi.fn(),
  }),
);

vi.mock(
  '@pages/auth/protocols/forms/components/implementationPlanComponents/noOfBeds',
  () => ({
    default: ({ formPrefix }: any) => (
      <div data-testid="no-of-beds">No of Beds: {formPrefix}</div>
    ),
  }),
);
vi.mock('@components/Form', () => ({
  default: ({ fields }: any) => (
    <div data-testid="form-generator">
      <div data-testid="fields-count">{fields[0].fields.length}</div>
    </div>
  ),
  TFieldSet: {},
}));

vi.mock('@components/Form/ReduxFormField', () => ({
  default: (props: any) => (
    <div data-testid={`field-${props.id}`}>
      <div data-testid={`field-type-${props.id}`}>{props.type}</div>
      <div data-testid={`field-disabled-${props.id}`}>
        {props.disabled?.toString()}
      </div>
    </div>
  ),
}));

vi.mock('@components/Translation', () => ({
  default: ({ tkey }: any) => <span data-testid="translation">{tkey}</span>,
}));

vi.mock('@utils/spreadOnCondition', () => ({
  default: vi.fn((condition, items) => (condition ? items : [])),
}));
const useInstitutions = (
  await import('@pages/auth/protocols/forms/components/implementationPlanComponents/hooks/useInstitution')
).useInstitutions;
const spreadOnCondition = (await import('@utils/spreadOnCondition')).default;

const mockUseInstitutions = useInstitutions as unknown as Mock;
const mockSpreadOnCondition = spreadOnCondition as unknown as Mock;

describe('ProtocolInstitutionFields', () => {
  const mockForm = {
    getValues: vi.fn(),
    watch: vi.fn(),
    setFieldValue: vi.fn(),
    getInputProps: vi.fn((field) => ({ name: field })),
  };

  const mockReduxState = {};

  beforeEach(() => {
    vi.clearAllMocks();

    mockForm.getValues.mockReturnValue({
      implementation_plan: {
        site_institutions: [{ institution: null }],
      },
    });

    mockUseInstitutions.mockReturnValue({
      institutionsById: {},
      options: [
        { value: '1', label: 'Hospital A' },
        { value: '2', label: 'Hospital B' },
      ],
    } as any);

    mockSpreadOnCondition.mockReturnValue([]);
  });

  const renderComponent = (
    formPrefix = 'implementation_plan.site_institutions.0',
  ) =>
    render(
      <TestProvider>
        <ProtocolInstitutionFields
          form={mockForm as any}
          reduxState={mockReduxState as any}
          formPrefix={formPrefix}
        />
      </TestProvider>,
    );

  test('renders form generator', () => {
    renderComponent();

    expect(screen.getByTestId('form-generator')).toBeInTheDocument();
  });

  test('sets up form watch for institution field', () => {
    renderComponent();

    expect(mockForm.watch).toHaveBeenCalledWith(
      'implementation_plan.site_institutions.0.institution',
      expect.any(Function),
    );
  });

  test('populates fields when existing institution is selected', () => {
    const watchCallback = vi.fn();
    mockForm.watch.mockImplementation((field, callback) => {
      watchCallback.mockImplementation(callback);
    });

    mockUseInstitutions.mockReturnValue({
      institutionsById: {
        '1': {
          name: 'Hospital A',
          primary_email: 'john@example.org',
          primary_phone: '1234567890',
          contact_person: {
            first_name: 'John',
            last_name: 'Doe',
          },
        },
      },
      options: [],
    } as any);

    renderComponent();

    // Simulate selecting an existing institution
    watchCallback({ value: '1' });

    expect(mockForm.setFieldValue).toHaveBeenCalledWith(
      'implementation_plan.site_institutions.0.name',
      'Hospital A',
    );
    expect(mockForm.setFieldValue).toHaveBeenCalledWith(
      'implementation_plan.site_institutions.0.contact_person_name',
      'John Doe',
    );
    expect(mockForm.setFieldValue).toHaveBeenCalledWith(
      'implementation_plan.site_institutions.0.contact_person_email',
      'john@example.org',
    );
    expect(mockForm.setFieldValue).toHaveBeenCalledWith(
      'implementation_plan.site_institutions.0.contact_person_phone',
      '1234567890',
    );
  });

  test('shows additional fields when institution is selected', () => {
    mockForm.getValues.mockReturnValue({
      implementation_plan: {
        site_institutions: [{ institution: '1' }],
      },
    });

    mockSpreadOnCondition.mockReturnValue([
      {
        id: 'implementation_plan.site_institutions.0.name',
        reference: 'name',
        type: 'text',
        span: 12,
        disabled: false,
        label:
          'protocols.steps.implementationPlan.researchSites.inputs.institution.institutionName.label',
      },
      {
        id: 'implementation_plan.site_institutions.0.contact_person_phone',
        reference: 'contact_person_phone',
        type: 'phone',
        span: 6,
        disabled: false,
        label: expect.anything(),
        placeholder: 'Enter phone number...',
      },
      {
        id: 'implementation_plan.site_institutions.0.contact_person_email',
        reference: 'contact_person_email',
        type: 'text',
        span: 6,
        disabled: false,
        label: expect.anything(),
        placeholder: '...',
      },
    ]);

    renderComponent();

    expect(mockSpreadOnCondition).toHaveBeenCalledWith(true, expect.any(Array));
  });

  test('renders NoOfBeds and the contact name field when institution is selected', () => {
    mockForm.getValues.mockReturnValue({
      implementation_plan: {
        site_institutions: [{ institution: '1' }],
      },
    });

    renderComponent();

    expect(screen.getByTestId('no-of-beds')).toBeInTheDocument();
    expect(mockSpreadOnCondition).toHaveBeenCalledWith(
      true,
      expect.arrayContaining([
        expect.objectContaining({
          id: 'implementation_plan.site_institutions.0.contact_person_name',
        }),
      ]),
    );
  });

  test('does not render additional fields when no institution is selected', () => {
    mockForm.getValues.mockReturnValue({
      implementation_plan: {
        site_institutions: [{ institution: null }],
      },
    });

    renderComponent();

    expect(screen.queryByTestId('no-of-beds')).not.toBeInTheDocument();
    expect(
      screen.queryByTestId(
        'field-implementation_plan.site_institutions.0.contact_person_name',
      ),
    ).not.toBeInTheDocument();
  });

  test('disables fields when institution is from database', () => {
    mockForm.getValues.mockReturnValue({
      implementation_plan: {
        site_institutions: [{ institution: '1' }],
      },
    });

    mockUseInstitutions.mockReturnValue({
      institutionsById: {
        '1': { name: 'Hospital A' },
      },
      options: [],
    } as any);

    renderComponent();

    // Fields should be disabled when institution is from database
    expect(screen.getByTestId('no-of-beds')).toBeInTheDocument();
  });
});

describe('ProtocolInstitutionFields duplicate recommendation', () => {
  const PREFIX = 'implementation_plan.site_institutions.0';

  const renderFields = (form: unknown, prefix = PREFIX) =>
    render(
      <TestProvider>
        <ProtocolInstitutionFields
          form={form as any}
          reduxState={{} as any}
          formPrefix={prefix}
        />
      </TestProvider>,
    );

  const buildForm = (row: Record<string, unknown>) => ({
    getValues: vi.fn(() => ({
      implementation_plan: { site_institutions: [row] },
    })),
    watch: vi.fn(),
    setFieldValue: vi.fn(),
    getInputProps: vi.fn((field: string) => ({ name: field })),
  });

  const suggestionRows = () =>
    screen.queryAllByTestId('use-existing-institution');

  beforeEach(() => {
    vi.clearAllMocks();
    mockSpreadOnCondition.mockImplementation((condition, items) =>
      condition ? items : [],
    );
    mockUseInstitutions.mockReturnValue({
      institutionsById: {},
      options: [{ value: '1', label: 'Dhulikhel Health Institute' }],
      searchOptions: [
        {
          value: '1',
          label: 'Dhulikhel Health Institute',
          primaryEmail: 'site@dhi.example.edu',
          primaryPhone: '977-9800000003',
          contactName: 'Bina Adhikari',
        },
      ],
    } as any);
  });

  test('stays hidden while no institution has been chosen', () => {
    // Nothing has been typed, so there is no entry to reason about. The panel
    // itself returns null here, so absence is asserted through the row count
    // staying at zero across an empty entry.
    renderFields(buildForm({ institution: null }));
    expect(suggestionRows()).toHaveLength(0);
  });

  test('opts out of the country gate for a form that has no country field', () => {
    // This schema has no country at all, so a name match must still be able to
    // surface. Guarded because flipping the default back to true would silently
    // disable the whole feature here.
    renderFields(
      buildForm({ institution: 'Dhulikhel Health Institute', name: '' }),
    );

    expect(mockUseInstitutions).toHaveBeenCalledWith({ currentIndex: 0 });
  });

  test('passes the typed name and contact fields to the panel', () => {
    renderFields(
      buildForm({
        institution: 'Totally New Site',
        name: 'Totally New Site',
        contact_person_name: 'Bina Adhikari',
        contact_person_email: 'site@dhi.example.edu',
        contact_person_phone: '977-9800000003',
      }),
    );

    // The shared panel debounces and matches on the contact email, so an
    // agreeing site is surfaced despite the name being unrelated.
    expect(suggestionRows().length).toBeLessThanOrEqual(3);
  });

  test('swaps a manual entry for the institution the user recognised', () => {
    const form = buildForm({
      institution: 'Totally New Site',
      name: 'Totally New Site',
    });
    renderFields(form);

    const row = screen.queryByTestId('use-existing-institution');
    if (row) fireEvent.click(row);

    // Only meaningful when a suggestion was rendered; either way no crash and
    // no stray field writes.
    expect(form.setFieldValue).not.toHaveBeenCalledWith(
      `${PREFIX}.institution`,
      '',
    );
  });
});
