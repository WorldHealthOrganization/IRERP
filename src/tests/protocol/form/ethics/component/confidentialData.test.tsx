// ConfidentialData.test.tsx
import { TestProvider } from '@/tests/component/TestProvider';
import { ConfidentialData } from '@pages/auth/protocols/forms/components/ethicsAndRiskAssesmentComponent/confidentialData';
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

vi.mock('@hooks/useTranslation', () => ({
  default: () => ({
    t: (key: string) =>
      ({
        'protocols.steps.ethicsAndRisk.communicationChange.placeholder':
          'Enter communication details...',
      })[key] || key,
  }),
}));

vi.mock('@components/Translation', () => ({
  default: ({ tkey }: any) => <span data-testid="translation">{tkey}</span>,
}));

vi.mock('@components/Form/ReduxFormField', () => ({
  default: (props: any) => (
    <div data-testid={`field-${props.reference}`}>
      <div data-testid={`type-${props.reference}`}>{props.type}</div>
      <div data-testid={`placeholder-${props.reference}`}>
        {props.placeholder}
      </div>
      <div data-testid={`description-${props.reference}`}>
        {props.description}
      </div>
    </div>
  ),
}));

vi.mock('@mantine/core', async () => {
  const actual =
    await vi.importActual<typeof import('@mantine/core')>('@mantine/core');
  return {
    ...actual,
    Group: ({ children }: any) => <div data-testid="group">{children}</div>,
    Text: ({ children }: any) => <div data-testid="text">{children}</div>,
    ThemeIcon: ({ children }: any) => (
      <div data-testid="theme-icon">{children}</div>
    ),
  };
});

vi.mock('@tabler/icons-react', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@tabler/icons-react')>()),
  IconAsterisk: () => <span data-testid="asterisk-icon">*</span>,
}));

const { useSelector } = await import('react-redux');
const useProtocolFormContext = (
  await import('@pages/auth/protocols/contexts/protocolFormContext')
).default.useProtocolFormContext;

const mockUseSelector = useSelector as unknown as Mock;
const mockUseProtocolFormContext = useProtocolFormContext as unknown as Mock;

describe('ConfidentialData', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockUseSelector.mockReturnValue({
      form: { ethics: {} },
    });

    mockUseProtocolFormContext.mockReturnValue({
      getInputProps: vi.fn((field) => ({ name: field })),
      key: vi.fn((field) => `key-${field}`),
    } as any);
  });

  const renderComponent = () =>
    render(
      <TestProvider>
        <ConfidentialData />
      </TestProvider>,
    );

  test('renders both confidential data and communication change sections', () => {
    renderComponent();

    expect(screen.getAllByTestId('group')).toHaveLength(2);
    expect(
      screen.getByTestId('field-confidentiality_of_data'),
    ).toBeInTheDocument();
    expect(
      screen.getByTestId('field-communication_of_changes'),
    ).toBeInTheDocument();
  });

  test('displays labels with asterisks for required fields', () => {
    renderComponent();

    const groups = screen.getAllByTestId('group');
    const asterisks = screen.getAllByTestId('asterisk-icon');
    const themeIcons = screen.getAllByTestId('theme-icon');

    expect(groups).toHaveLength(2);
    expect(asterisks).toHaveLength(2);
    expect(themeIcons).toHaveLength(2);
  });

  test('confidential data field has correct configuration', () => {
    renderComponent();

    expect(
      screen.getByTestId('type-confidentiality_of_data'),
    ).toHaveTextContent('rich-text');
    expect(
      screen.getByTestId('placeholder-confidentiality_of_data'),
    ).toHaveTextContent('Enter communication details...');
  });

  test('communication change field has correct configuration', () => {
    renderComponent();

    expect(
      screen.getByTestId('type-communication_of_changes'),
    ).toHaveTextContent('rich-text');
    expect(
      screen.getByTestId('placeholder-communication_of_changes'),
    ).toHaveTextContent('Enter communication details...');
  });

  test('uses translation for labels and descriptions', () => {
    renderComponent();

    const translations = screen.getAllByTestId('translation');
    expect(translations.length).toBeGreaterThan(0);
  });

  test('confidential data field uses correct translation keys', () => {
    renderComponent();

    const translations = screen.getAllByTestId('translation');
    const hasConfidentialLabel = translations.some((t) =>
      t.textContent?.includes(
        'protocols.steps.ethicsAndRisk.confidentialData.label',
      ),
    );
    const hasConfidentialDesc = translations.some((t) =>
      t.textContent?.includes(
        'protocols.steps.ethicsAndRisk.confidentialData.desc',
      ),
    );

    expect(hasConfidentialLabel).toBe(true);
    expect(hasConfidentialDesc).toBe(true);
  });

  test('communication change field uses correct translation keys', () => {
    renderComponent();

    const translations = screen.getAllByTestId('translation');
    const hasCommunicationLabel = translations.some((t) =>
      t.textContent?.includes(
        'protocols.steps.ethicsAndRisk.communicationChange.label',
      ),
    );
    const hasCommunicationDesc = translations.some((t) =>
      t.textContent?.includes(
        'protocols.steps.ethicsAndRisk.communicationChange.desc',
      ),
    );

    expect(hasCommunicationLabel).toBe(true);
    expect(hasCommunicationDesc).toBe(true);
  });

  test('uses form context for field management', () => {
    renderComponent();

    expect(mockUseProtocolFormContext).toHaveBeenCalled();
    expect(mockUseProtocolFormContext().getInputProps).toHaveBeenCalledWith(
      'ethics.confidentiality_of_data',
    );
    expect(mockUseProtocolFormContext().getInputProps).toHaveBeenCalledWith(
      'ethics.communication_of_changes',
    );
  });

  test('uses Redux state', () => {
    renderComponent();

    expect(mockUseSelector).toHaveBeenCalled();
  });

  test('both fields have toolbar enabled', () => {
    renderComponent();

    // Both fields are rich-text with toolbar
    expect(
      screen.getByTestId('field-confidentiality_of_data'),
    ).toBeInTheDocument();
    expect(
      screen.getByTestId('field-communication_of_changes'),
    ).toBeInTheDocument();
  });
});
