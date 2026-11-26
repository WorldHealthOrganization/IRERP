// ProtocolRoutingSummaryForm.test.tsx
import { TestProvider } from '@/tests/component/TestProvider';
import ProtocolRoutingSummaryFields from '@pages/auth/protocols/forms/components/protocolRoutingSummaryComponents';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

// ------------------------
// Mock Translation
// ------------------------
vi.mock('@components/Translation', () => ({
  __esModule: true,
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

// ------------------------
// Mock all children to avoid Mantine useFormContext errors
// ------------------------
vi.mock(
  '@pages/auth/protocols/forms/components/protocolRoutingSummaryComponents/AssignedIrcFields',
  () => ({
    __esModule: true,
    default: () => (
      <div data-testid="assigned-irc-fields">AssignedIrcFields</div>
    ),
  }),
);

vi.mock(
  '@pages/auth/protocols/forms/components/protocolRoutingSummaryComponents/SharedIRCs',
  () => ({
    __esModule: true,
    default: () => <div data-testid="shared-ircs">SharedIRCs</div>,
  }),
);

vi.mock(
  '@pages/auth/protocols/forms/components/protocolRoutingSummaryComponents/SubmissionNoteField',
  () => ({
    __esModule: true,
    default: () => (
      <div data-testid="submission-note-field">SubmissionNoteField</div>
    ),
  }),
);

vi.mock(
  '@pages/auth/protocols/forms/components/protocolRoutingSummaryComponents/ConfirmEthicalComplianceFields',
  () => ({
    __esModule: true,
    default: () => (
      <div data-testid="confirm-ethical-compliance-fields">
        ConfirmEthicalComplianceFields
      </div>
    ),
  }),
);

describe('ProtocolRoutingSummaryFields', () => {
  const renderComponent = () =>
    render(
      <TestProvider>
        <MemoryRouter>
          <ProtocolRoutingSummaryFields />
        </MemoryRouter>
      </TestProvider>,
    );

  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('renders the title translation', () => {
    renderComponent();

    expect(
      screen.getByText('protocols.steps.protocolRoutingSummary.title'),
    ).toBeInTheDocument();
  });

  test('renders all child components', () => {
    renderComponent();

    expect(screen.getByTestId('assigned-irc-fields')).toBeInTheDocument();
    expect(screen.getByTestId('shared-ircs')).toBeInTheDocument();
    expect(screen.getByTestId('submission-note-field')).toBeInTheDocument();
    expect(
      screen.getByTestId('confirm-ethical-compliance-fields'),
    ).toBeInTheDocument();
  });
});
