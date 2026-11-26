import { PROTOCOL_FORM_ROUTE_STEPS } from '@/constants/protocols';
import { TestProvider } from '@/tests/component/TestProvider';
import ProtocolForms from '@pages/auth/protocols/forms';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, useParams } from 'react-router-dom';
import { vi, type Mock } from 'vitest';

// Mock useParams
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();
  return {
    ...actual,
    useParams: vi.fn(),
  };
});

// Mock all lazy-loaded components
vi.mock('@pages/auth/protocols/forms/aboutYourResearchForm', () => ({
  __esModule: true,
  default: () => <div data-testid="about-form">About Form</div>,
}));
vi.mock('@pages/auth/protocols/forms/ethicsAndRiskAssessmentForm', () => ({
  __esModule: true,
  default: () => <div data-testid="ethics-form">Ethics Form</div>,
}));
vi.mock('@pages/auth/protocols/forms/researchTeamForm', () => ({
  __esModule: true,
  default: () => <div data-testid="team-form">Team Form</div>,
}));
vi.mock('@pages/auth/protocols/forms/supportingDocumentsForms', () => ({
  __esModule: true,
  default: () => <div data-testid="docs-form">Docs Form</div>,
}));
vi.mock('@pages/auth/protocols/forms/implementationPlanForm', () => ({
  __esModule: true,
  default: () => <div data-testid="impl-form">Implementation Form</div>,
}));
vi.mock('@pages/auth/protocols/forms/methodologyForm', () => ({
  __esModule: true,
  default: () => <div data-testid="methodology-form">Methodology Form</div>,
}));
vi.mock('@pages/auth/protocols/forms/protocolRoutingSummaryForm', () => ({
  __esModule: true,
  default: () => <div data-testid="summary-form">Summary Form</div>,
}));
vi.mock('@pages/auth/protocols/forms/sponsorAndBudgetForm', () => ({
  __esModule: true,
  default: () => <div data-testid="sponsor-form">Sponsor Form</div>,
}));

describe('ProtocolForms', () => {
  const renderProtocolForm = () =>
    render(
      <TestProvider>
        <MemoryRouter>
          <ProtocolForms />
        </MemoryRouter>
      </TestProvider>,
    );

  afterEach(() => {
    vi.clearAllMocks();
  });

  test('renders AboutYourResearchForm when step is ABOUT_YOUR_RESEARCH', async () => {
    (useParams as Mock).mockReturnValue({
      step: PROTOCOL_FORM_ROUTE_STEPS.ABOUT_YOUR_RESEARCH,
    });
    renderProtocolForm();
    expect(await screen.findByTestId('about-form')).toBeInTheDocument();
  });

  test('renders EthicsRiskAssessmentForm when step is ETHICS_AND_RISK_ASSESSMENT', async () => {
    (useParams as Mock).mockReturnValue({
      step: PROTOCOL_FORM_ROUTE_STEPS.ETHICS_AND_RISK_ASSESSMENT,
    });
    renderProtocolForm();
    expect(await screen.findByTestId('ethics-form')).toBeInTheDocument();
  });

  test('renders ResearchTeamForm', async () => {
    (useParams as Mock).mockReturnValue({
      step: PROTOCOL_FORM_ROUTE_STEPS.RESEARCH_TEAM_AND_CONTACT_INFO,
    });
    renderProtocolForm();
    expect(await screen.findByTestId('team-form')).toBeInTheDocument();
  });

  test('renders SupportingDocumentsForm', async () => {
    (useParams as Mock).mockReturnValue({
      step: PROTOCOL_FORM_ROUTE_STEPS.SUPPORTING_DOCUMENTS,
    });
    renderProtocolForm();
    expect(await screen.findByTestId('docs-form')).toBeInTheDocument();
  });

  test('renders ImplementationPlanForm', async () => {
    (useParams as Mock).mockReturnValue({
      step: PROTOCOL_FORM_ROUTE_STEPS.IMPLEMENTATION_PLAN,
    });
    renderProtocolForm();
    expect(await screen.findByTestId('impl-form')).toBeInTheDocument();
  });

  test('renders MethodologyForm', async () => {
    (useParams as Mock).mockReturnValue({
      step: PROTOCOL_FORM_ROUTE_STEPS.METHODOLOGY,
    });
    renderProtocolForm();
    expect(await screen.findByTestId('methodology-form')).toBeInTheDocument();
  });

  test('renders SponsorAndBudgetForm', async () => {
    (useParams as Mock).mockReturnValue({
      step: PROTOCOL_FORM_ROUTE_STEPS.SPONSORSHIP_AND_BUDGET,
    });
    renderProtocolForm();
    expect(await screen.findByTestId('sponsor-form')).toBeInTheDocument();
  });

  test('renders ProtocolRoutingSummaryForm', async () => {
    (useParams as Mock).mockReturnValue({
      step: PROTOCOL_FORM_ROUTE_STEPS.PROTOCOL_ROUTING_SUMMARY,
    });
    renderProtocolForm();
    expect(await screen.findByTestId('summary-form')).toBeInTheDocument();
  });

  test('throws error when step is invalid', () => {
    (useParams as Mock).mockReturnValue({ step: 'INVALID' });
    expect(() => renderProtocolForm()).toThrow(/Protocol form step not found/);
  });
});
