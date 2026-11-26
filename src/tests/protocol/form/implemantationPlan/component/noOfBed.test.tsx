import { TestProvider } from '@/tests/component/TestProvider';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';

async function setupMocks({
  valueExtractorReturn = false,
  getValuesReturn = {},
  getInputPropsReturn = { value: '' },
} = {}) {
  vi.doMock('@components/Translation', () => ({
    __esModule: true,
    default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
  }));

  vi.doMock('@hooks/useTranslation', () => ({
    __esModule: true,
    default: () => ({ t: (k: string) => k }),
  }));

  vi.doMock('@components/Form/ReduxFormField', () => ({
    __esModule: true,
    default: (props: any) => (
      <div
        data-testid="redux-form-field"
        data-id={props.id}
        data-type={props.type}
        data-reference={props.reference}
      >
        {props.label || null}
        {props.placeholder ? <span>{props.placeholder}</span> : null}
        {props.children}
      </div>
    ),
  }));

  vi.doMock('@redux/slices/protocol.slice', () => ({
    selectProtocol: vi.fn(),
  }));

  const mockWatchStore: Record<
    string,
    ((...args: any[]) => unknown) | undefined
  > = {};
  const mockWatch = (path: string, cb: (...args: any[]) => unknown) => {
    mockWatchStore[path] = cb;
    return () => {
      delete mockWatchStore[path];
    };
  };

  vi.doMock('@pages/auth/protocols/contexts/protocolFormContext', () => ({
    __esModule: true,
    default: {
      useProtocolFormContext: () => ({
        getValues: () => getValuesReturn,
        getInputProps: () => getInputPropsReturn,
        watch: mockWatch,
        setFieldValue: vi.fn(),
        key: (p: string) => p,
      }),
    },
  }));

  vi.doMock('@utils/valueExtractor', () => ({
    __esModule: true,
    default: () => valueExtractorReturn,
  }));

  vi.doMock('react-redux', () => ({
    __esModule: true,
    useSelector: () => ({ form: { implementation_plan: {} } }),
  }));

  return mockWatchStore;
}

async function importComponent() {
  const mod =
    await import('@pages/auth/protocols/forms/components/implementationPlanComponents/noOfBeds');
  return mod.default;
}

afterEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
});

test('renders label and switch field', async () => {
  await setupMocks();
  const NoOfBeds = await importComponent();
  render(
    <TestProvider>
      <NoOfBeds formPrefix="site_institutions.0" />
    </TestProvider>,
  );

  // label
  expect(
    screen.getByText(
      'protocols.steps.implementationPlan.researchSites.inputs.institution.numberOfBed.label',
    ),
  ).toBeInTheDocument();

  // find the field with the specific data-id (switch)
  const allFields = screen.getAllByTestId('redux-form-field');
  const switchField = allFields.find(
    (el) =>
      el.getAttribute('data-id') ===
      'site_institutions.0.no_bed_not_applicable',
  );
  expect(switchField).toBeDefined();
  expect(switchField).toHaveAttribute(
    'data-id',
    'site_institutions.0.no_bed_not_applicable',
  );
});

test('shows numeric field when notApplicable is false', async () => {
  await setupMocks({ valueExtractorReturn: false });
  const NoOfBeds = await importComponent();
  render(
    <TestProvider>
      <NoOfBeds formPrefix="site_institutions.0" />
    </TestProvider>,
  );
  const found = screen
    .getAllByTestId('redux-form-field')
    .some((el) => el.getAttribute('data-id') === 'site_institutions.0.no_bed');
  expect(found).toBe(true);
});

test('hides numeric field when notApplicable is true', async () => {
  await setupMocks({ valueExtractorReturn: true });
  const NoOfBeds = await importComponent();
  render(
    <TestProvider>
      <NoOfBeds formPrefix="site_institutions.0" />
    </TestProvider>,
  );
  const anyNumberField = screen
    .getAllByTestId('redux-form-field')
    .some((el) => el.getAttribute('data-id') === 'site_institutions.0.no_bed');
  expect(anyNumberField).toBe(false);
});
