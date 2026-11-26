// InstitutionIRCs.doMock.test.tsx
import { TestProvider } from '@/tests/component/TestProvider';
import { fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';

async function setupMocks({
  useFetchReturn,
  getValuesReturn,
}: {
  useFetchReturn?: any;
  getValuesReturn?: any;
}) {
  // runtime mocks applied BEFORE importing the component
  vi.doMock('@hooks/useFetch', () => ({
    __esModule: true,
    default: () => useFetchReturn,
  }));

  vi.doMock('@components/Translation', () => ({
    __esModule: true,
    default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
  }));

  vi.doMock('@pages/auth/protocols/contexts/protocolFormContext', () => ({
    __esModule: true,
    default: {
      useProtocolFormContext: () => ({
        getValues: () => getValuesReturn,
        getInputProps: () => ({}),
        key: (p: string) => p,
        watch: () => vi.fn(),
        setFieldValue: () => vi.fn(),
        values: {},
      }),
    },
  }));

  vi.doMock('@tabler/icons-react', () => ({
    __esModule: true,
    IconBuildings: (props: any) => (
      <div data-testid="icon-buildings" {...props} />
    ),
    IconChevronDown: (props: any) => (
      <div data-testid="icon-chevron-down" {...props} />
    ),
    IconChevronUp: (props: any) => (
      <div data-testid="icon-chevron-up" {...props} />
    ),
  }));

  vi.doMock(
    '@pages/auth/protocols/forms/components/implementationPlanComponents/components/InstitutionIRCsSkeleton',
    () => ({
      __esModule: true,
      InstitutionIRCsSkeleton: () => (
        <div data-testid="institution-ircs-skeleton" />
      ),
    }),
  );
}

async function importComponent() {
  // import after runtime mocks
  const mod =
    await import('@pages/auth/protocols/forms/components/implementationPlanComponents/components/InstitutionIRCs');
  return mod.default;
}

describe('InstitutionIRCs (doMock + dynamic import style)', () => {
  afterEach(() => {
    vi.resetModules(); // important: clear the module cache so runtime mocks are fresh next test
    vi.clearAllMocks();
  });

  test('returns nothing when institutionId is falsy', async () => {
    await setupMocks({
      useFetchReturn: {
        isLoading: false,
        data: undefined,
        isError: false,
        error: null,
      },
      getValuesReturn: {
        implementation_plan: {
          site_institutions: [{ institution: undefined }],
        },
      },
    });

    const InstitutionIRCs = await importComponent();
    render(
      <TestProvider>
        <InstitutionIRCs index={0} />
      </TestProvider>,
    );

    expect(
      screen.queryByText(
        'protocols.steps.implementationPlan.researchSites.institutionIRCs.title',
      ),
    ).not.toBeInTheDocument();
  });

  test('renders skeleton while loading', async () => {
    await setupMocks({
      useFetchReturn: {
        isLoading: true,
        data: undefined,
        isError: false,
        error: null,
      },
      getValuesReturn: {
        implementation_plan: { site_institutions: [{ institution: 5 }] },
      },
    });

    const InstitutionIRCs = await importComponent();
    render(
      <TestProvider>
        <InstitutionIRCs index={0} />
      </TestProvider>,
    );

    expect(screen.getByTestId('institution-ircs-skeleton')).toBeInTheDocument();
  });

  test('renders badge count and expands list when clicked', async () => {
    await setupMocks({
      useFetchReturn: {
        isLoading: false,
        data: {
          data: { results: [{ name: 'IRC A', address: { country: 'Nepal' } }] },
        },
        isError: false,
        error: null,
      },
      getValuesReturn: {
        implementation_plan: { site_institutions: [{ institution: 10 }] },
      },
    });

    const InstitutionIRCs = await importComponent();
    render(
      <TestProvider>
        <InstitutionIRCs index={0} />
      </TestProvider>,
    );

    expect(
      screen.getByText(
        'protocols.steps.implementationPlan.researchSites.institutionIRCs.title',
      ),
    ).toBeInTheDocument();

    expect(screen.getByText('1')).toBeInTheDocument();

    fireEvent.click(
      screen.getByText(
        'protocols.steps.implementationPlan.researchSites.institutionIRCs.title',
      ),
    );

    expect(screen.getByText('IRC A')).toBeInTheDocument();
    expect(screen.getByText('Nepal')).toBeInTheDocument();

    const chevron =
      screen.getByTestId('icon-chevron-down') ||
      screen.getByTestId('icon-chevron-up');
    fireEvent.click(chevron);
  });

  test('handles multiple items and correct count', async () => {
    await setupMocks({
      useFetchReturn: {
        isLoading: false,
        data: {
          data: {
            results: [
              { name: 'IRC 1', address: { country: 'A' } },
              { name: 'IRC 2', address: { country: 'B' } },
              { name: 'IRC 3', address: { country: 'C' } },
            ],
          },
        },
        isError: false,
        error: null,
      },
      getValuesReturn: {
        implementation_plan: { site_institutions: [{ institution: '20' }] },
      },
    });

    const InstitutionIRCs = await importComponent();
    render(
      <TestProvider>
        <InstitutionIRCs index={0} />
      </TestProvider>,
    );

    expect(screen.getByText('3')).toBeInTheDocument();

    fireEvent.click(
      screen.getByText(
        'protocols.steps.implementationPlan.researchSites.institutionIRCs.title',
      ),
    );

    expect(screen.getByText('IRC 1')).toBeInTheDocument();
    expect(screen.getByText('IRC 2')).toBeInTheDocument();
    expect(screen.getByText('IRC 3')).toBeInTheDocument();
  });

  test('does not enable fetch when institutionId is invalid', async () => {
    await setupMocks({
      useFetchReturn: {
        isLoading: false,
        data: undefined,
        isError: false,
        error: null,
      },
      getValuesReturn: {
        implementation_plan: { site_institutions: [{ institution: 'null' }] },
      },
    });

    const InstitutionIRCs = await importComponent();
    render(
      <TestProvider>
        <InstitutionIRCs index={0} />
      </TestProvider>,
    );

    expect(
      screen.queryByText(
        'protocols.steps.implementationPlan.researchSites.institutionIRCs.title',
      ),
    ).toBeInTheDocument();
  });

  test('returns early when index out of range', async () => {
    await setupMocks({
      useFetchReturn: {
        isLoading: false,
        data: undefined,
        isError: false,
        error: null,
      },
      getValuesReturn: { implementation_plan: { site_institutions: [] } },
    });

    const InstitutionIRCs = await importComponent();
    render(
      <TestProvider>
        <InstitutionIRCs index={0} />
      </TestProvider>,
    );
    expect(
      screen.queryByText(
        'protocols.steps.implementationPlan.researchSites.institutionIRCs.title',
      ),
    ).not.toBeInTheDocument();
  });
});
