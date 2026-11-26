import { IResearchRegistry } from '@/interface/protocol.interface';
import { ResearchRegistryHeader } from '@/pages/researchRegistry/components/detailComponents/research-registry-header';
import {
  ResearchRegistrySections,
  visibleSections,
} from '@/pages/researchRegistry/components/detailComponents/research-registry-sections';
import { ResearchRegistrySidebar } from '@/pages/researchRegistry/components/detailComponents/research-registry-sidebar';
import { TestProvider } from '@/tests/component/TestProvider';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

vi.mock('@hooks/useAppBrandingData', () => ({
  useAppBrandingData: () => ({
    brandingData: { portal_name: 'NHRC Research Portal' },
    isLoading: false,
  }),
}));

const contact = (type: string, role: string, fullname: string) => ({
  type,
  role,
  fullname,
  affiliation: [
    { institution_name: 'Nepal Healthcare', department: 'Pharmacy' },
  ],
  email: `${fullname.split(' ')[0].toLowerCase()}@example.com`,
  phone: '+977-9800000001',
  address: 'Kathmandu, Bagmati, Nepal',
});

// Shaped like GET /protocols/about/:id/public (WHO TRDS)
const protocol = {
  id: 2097,
  protocol_num: '2620262097',
  registry_number: '2620262097',
  public_title: 'Anemia in dialysis',
  scientific_title: 'Anemia management among dialysis patients',
  status: 'approved',
  approval_status: 'Approved',
  protocol_status_label: 'Ongoing',
  protocol_type: 'Observational',
  is_clinical_trial: false,
  irc: 'Nepal Healthcare IRC',
  registration_date: '2026-09-20',
  secondary_ids: [{ issuing_authority: 'NCT', number: '0001' }],
  funding: {
    is_self_sponsored: false,
    source_of_support: 'Health Fund',
    primary_sponsor: { name: 'Health Fund', address: 'Kathmandu' },
    secondary_sponsors: [],
  },
  contacts: {
    public: [
      contact('public_contact_person', 'Public Contact Person', 'Pub Person'),
    ],
    scientific: [
      contact(
        'scientific_contact_person',
        'Scientific Contact Person',
        'Sci Person',
      ),
    ],
    principal_investigators: [
      contact('principal_investigator', 'Principal Investigator', 'Pi Person'),
    ],
  },
  countries_of_recruitment: ['Nepal'],
  health_conditions: ['Kidney failure'],
  intervention_details: {
    name: null,
    description: null,
    control_arm_description: null,
  },
  study_design: 'cross_sectional',
  purpose_of_study: 'Health Services Research',
  trial_phase: null,
  masking: null,
  allocation_concealment: null,
  sequence_generator: null,
  inclusion_criteria: {
    sex: 'All',
    min_age: 18,
    max_age: 100,
    other_details: 'Adults on dialysis',
  },
  exclusion_criteria: 'Incomplete records',
  sample_size: { nepal_sample_size: 323, global_sample_size: 323 },
  recruitment_status: 'Pending: Participants are not yet being recruited',
  first_enrollment_date: '2020-01-01',
  outcomes: {
    primary: [
      { name: 'Hemoglobin level', metric: 'Lab reports', timepoint: 'Once' },
    ],
    secondary: [],
  },
  ethics_committee: {
    name: 'Nepal Healthcare IRC',
    email: 'irc@example.com',
    phone: '01-4000000',
    address: 'Kathmandu',
  },
  completion_date: '2099-04-01',
} as unknown as IResearchRegistry;

const renderUi = (ui: React.ReactNode) =>
  render(
    <TestProvider>
      <MemoryRouter>{ui}</MemoryRouter>
    </TestProvider>,
  );

describe('Research registry detail (WHO TRDS)', () => {
  it('identifies the study in the header', () => {
    const onBack = vi.fn();
    renderUi(<ResearchRegistryHeader protocol={protocol} onBack={onBack} />);
    expect(
      screen.getByText('Anemia management among dialysis patients'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Public title: Anemia in dialysis'),
    ).toBeInTheDocument();
    expect(screen.getByText('2620262097')).toBeInTheDocument();
    // Recruitment status without its long explanation
    expect(screen.getByText('Pending')).toBeInTheDocument();
    screen.getByText('Back to Research Registry').click();
    expect(onBack).toHaveBeenCalled();
  });

  it('shows the TRDS sections in order', () => {
    renderUi(<ResearchRegistrySections protocol={protocol} />);
    expect(
      screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent),
    ).toEqual([
      'Registration',
      'Contacts',
      'Study Details',
      'Participants & Recruitment',
      'Outcomes',
      'Funding & Sponsors',
      'Ethics Review',
    ]);
  });

  it('shows registration, sponsors and the ethics committee', () => {
    renderUi(<ResearchRegistrySections protocol={protocol} />);
    expect(screen.getByText('NHRC Research Portal')).toBeInTheDocument();
    expect(screen.getByText('NCT: 0001')).toBeInTheDocument();
    expect(screen.getByText('Health Fund — Kathmandu')).toBeInTheDocument();
    expect(screen.getByText('irc@example.com')).toBeInTheDocument();
  });

  it('shows each contact with affiliation, email, phone and address', () => {
    renderUi(<ResearchRegistrySections protocol={protocol} />);
    const cards = screen.getAllByTestId('registry-contact');
    expect(cards).toHaveLength(3);
    expect(cards[0]).toHaveTextContent('Pub Person');
    expect(cards[0]).toHaveTextContent('Pharmacy, Nepal Healthcare');
    expect(cards[0]).toHaveTextContent('pub@example.com');
    expect(cards[0]).toHaveTextContent('Kathmandu, Bagmati, Nepal');
  });

  it('leaves out empty fields and sections', () => {
    const sparse = {
      ...protocol,
      funding: { is_self_sponsored: null, secondary_sponsors: [] },
      outcomes: { primary: [], secondary: [] },
    } as unknown as IResearchRegistry;
    const ids = visibleSections(sparse).map((section) => section.id);
    expect(ids).not.toContain('funding-sponsors');
    expect(ids).not.toContain('outcomes');
    renderUi(<ResearchRegistrySections protocol={sparse} />);
    expect(screen.queryByText('Phase')).toBeNull();
    expect(screen.queryByText('Interventions')).toBeNull();
  });

  it('lists the sections under "On this page"', () => {
    renderUi(
      <>
        <ResearchRegistrySidebar protocol={protocol} />
        <ResearchRegistrySections protocol={protocol} />
      </>,
    );
    const links = within(screen.getByTestId('registry-on-this-page'));
    expect(links.getByText('Contacts')).toBeInTheDocument();
    expect(links.getByText('Ethics Review')).toBeInTheDocument();
  });
});
