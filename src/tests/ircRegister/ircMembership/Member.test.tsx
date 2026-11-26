import { TestProvider } from '@/tests/component/TestProvider';
import theme from '@/theme';
import { IRCMember } from '@/validations/irc.validation';
import { MantineProvider } from '@mantine/core';
import Member from '@pages/auth/ircRegister/ircMembership/Member';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { IRC } from '@/interface/irc.interface';

const defaultMember = {
  id: '1',
  role: 'admin',
  appointment_date_start: '2024-01-01',
  appointment_date_end: '2024-12-31',
  appointment_letter: [{ title: 'Appointment Letter.pdf' }],
  profile: {
    id: '1',
    first_name: 'John',
    last_name: 'Doe',
    middle_name: '',
    image: '',
    gender: 'male',
    technical_expertise: [{ name: 'Data Analysis' }, { name: 'Ethics Review' }],
  },
  cv_completeness: {
    is_complete: true,
    acquired_certs: ['Research Ethics Certificate'],
    missing_certs: [],
    errors: [],
  },
  same_institution_affiliation: true,
} as unknown as IRCMember;

const renderComponent = (member = defaultMember) => {
  return render(
    <TestProvider>
      <MemoryRouter>
        <MantineProvider theme={theme}>
          <Member
            member={member}
            refetchMembers={vi.fn()}
            refetchValidation={vi.fn()}
            irc={{ id: 1 } as IRC}
          />
        </MantineProvider>
      </MemoryRouter>
    </TestProvider>,
  );
};

describe('Member Component', () => {
  test('renders basic profile details', () => {
    renderComponent();
    expect(screen.getByText(/John/)).toBeInTheDocument();
    expect(screen.getByText(/Doe/)).toBeInTheDocument();
    expect(screen.getByText('CV')).toBeInTheDocument();
  });

  test('shows more details when expanded', () => {
    renderComponent();
    fireEvent.click(screen.getByText(/Collapse details/i));
    fireEvent.click(screen.getByText(/Show more details/i));
    expect(screen.getByText(/Technical Expertise/)).toBeInTheDocument();
    expect(screen.getByText(/Institution Affiliation/)).toBeInTheDocument();
  });

  test('renders incomplete CV correctly', async () => {
    const user = userEvent.setup();

    const member = {
      ...defaultMember,
      cv_completeness: {
        is_complete: false,
        acquired_certs: [],
        missing_certs: ['Ethics Training'],
        errors: ['No CV uploaded'],
        details: {
          training_certificates: {
            is_valid: false,
            details: '',
          },
          publication: '',
        },
      },
    };

    renderComponent(member);

    // Check the "Incomplete CV" label
    expect(screen.getByText(/Incomplete CV/)).toBeInTheDocument();

    // Hover to show hovercard
    const hoverTrigger = screen.getByRole('button', { name: /Incomplete CV/i });
    await user.hover(hoverTrigger);

    const hoverCard = await screen.findByRole('list');
    const { getAllByText } = within(hoverCard);

    const allMatches = getAllByText(
      (_, node) => node?.textContent === 'No CV uploaded',
    );
    expect(allMatches.length).toBeGreaterThan(0); // or:
    expect(allMatches.some(Boolean)).toBeTruthy();
  });

  test('renders missing appointment date', () => {
    const member = {
      ...defaultMember,
      appointment_date_start: null as unknown as string | Date | undefined,
      appointment_date_end: null as unknown as string | Date | undefined,
    };
    renderComponent(member);
    expect(screen.getByText(/Missing Tenure Dates/)).toBeInTheDocument();
  });

  test('renders no appointment letter', () => {
    const member = { ...defaultMember, appointment_letter: [] };
    renderComponent(member);
    expect(screen.getByText(/No Appointment Letter/)).toBeInTheDocument();
  });

  test('renders missing technical expertise', () => {
    const member = {
      ...defaultMember,
      profile: { ...defaultMember.profile, technical_expertise: [] },
    };
    renderComponent(member);
    expect(screen.getByText(/Missing Technical Expertise/)).toBeInTheDocument();
  });

  test('renders missing training certificate', () => {
    const member = {
      ...defaultMember,
      cv_completeness: {
        is_complete: false,
        acquired_certs: [],
        missing_certs: ['GCP'],
        errors: [],
        details: {
          training_certificates: {
            is_valid: false,
            details: '',
          },
          publication: '',
        },
      },
    };
    renderComponent(member);
    expect(screen.getByText(/GCP/)).toBeInTheDocument();
  });
});
