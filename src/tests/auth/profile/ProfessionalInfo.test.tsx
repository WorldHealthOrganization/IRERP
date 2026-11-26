import { TestProvider } from '@/tests/component/TestProvider';
import { TUser } from '@/validations/user.validation';
import ProfessionalInfo from '@pages/auth/users/profile/professionalInfo';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';

// Mock Translation component
vi.mock('@components/Translation', () => ({
  default: ({ tkey }: { tkey: string }) => <>{tkey}</>,
}));

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const mockUserAffiliated: TUser = {
  is_affiliated_with_institution: true,
  institutions: [
    {
      institution_name: 'Oxford University',
      institution_country: 'UK',
      institution_state: 'England',
      institution_city: 'Oxford',
      working_status: 'student',
      designation: 'Undergraduate',
      degree_name: 'BSc Computer Science',
      degree: 'Bachelor',
      department: 'Computer Science',
    },
  ],
} as TUser;

const mockUserNotAffiliated: TUser = {
  is_affiliated_with_institution: false,
  institutions: [],
} as unknown as TUser;

describe('ProfessionalInfo Component', () => {
  it('renders with non-affiliated user', () => {
    render(
      <TestProvider>
        <ProfessionalInfo userData={mockUserNotAffiliated} />
      </TestProvider>,
    );

    expect(
      screen.getByText('userProfile.sectionTitle.professional_info'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('userProfile.label.institue_affiliation'),
    ).toBeInTheDocument();
    expect(screen.getByText('No')).toBeInTheDocument();
  });

  // it('renders with affiliated user and displays institution info', () => {
  //   render(
  //     <TestProvider>
  //       <ProfessionalInfo userData={mockUserAffiliated} />
  //     </TestProvider>,
  //   );

  //   expect(screen.getByText('Yes')).toBeInTheDocument();
  //   expect(screen.getByText('Oxford University')).toBeInTheDocument();
  //   expect(screen.getByText('UK')).toBeInTheDocument();
  //   expect(screen.getByText('England')).toBeInTheDocument();
  //   expect(screen.getByText('Oxford')).toBeInTheDocument();
  //   expect(screen.getByText('Student')).toBeInTheDocument();
  //   expect(screen.getByText('BSc Computer Science')).toBeInTheDocument();
  //   expect(screen.getByText('Computer Science')).toBeInTheDocument();
  // });

  it('shows hyphen (-) for missing fields', () => {
    const userWithMissingFields = {
      is_affiliated_with_institution: true,
      institutions: [
        {
          institution_name: null,
          institution_country: null,
          institution_state: null,
          institution_city: null,
          working_status: null,
          designation: null,
          degree_name: null,
          department: null,
        },
      ],
    } as unknown as TUser;

    render(
      <TestProvider>
        <ProfessionalInfo userData={userWithMissingFields} />
      </TestProvider>,
    );
    expect(screen.getAllByText('-')).not.toHaveLength(0);
  });
});
