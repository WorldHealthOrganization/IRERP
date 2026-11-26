// import { Grid } from '@mantine/core'; // Import Mantine Grid
// import EducationAndExpertiseForm from '@pages/auth/users/completeProfile/educationAndExpertise';
// import { render, screen } from '@testing-library/react';
// import { MemoryRouter } from 'react-router-dom';
// import { TestProvider } from '../component/TestProvider';

// beforeAll(() => {
//   global.ResizeObserver = class {
//     observe() {}
//     unobserve() {}
//     disconnect() {}
//   };
// });

// describe('Professional Information', () => {
//   const renderEducationAndExpertise = () => {
//     render(
//       <TestProvider>
//         <MemoryRouter>
//           <Grid>
//             <EducationAndExpertiseForm />
//           </Grid>
//         </MemoryRouter>
//       </TestProvider>,
//     );
//   };
//   test('check the title', async () => {
//     renderEducationAndExpertise();
//     expect(
//       await screen.getByText(
//         /completeProfile.steps.educationAndExpertise.title/i,
//       ),
//     );
//   });
//   test('check the description', async () => {
//     renderEducationAndExpertise();
//     expect(
//       await screen.getByText(
//         /completeProfile.steps.educationAndExpertise.description/i,
//       ),
//     );
//   });
//   test('check the title of highest educational qualifaction', async () => {
//     renderEducationAndExpertise();
//     expect(
//       await screen.getByText(
//         /completeProfile.steps.educationAndExpertise.sectionTitle.highest_educational_qualification_completed/i,
//       ),
//     );
//   });
//   test('check institute label', async () => {
//     renderEducationAndExpertise();
//     expect(await screen.getByLabelText('Institute'));
//   });
//   // test('check Country label', async () => {
//   //   renderEducationAndExpertise();
//   //   expect(await screen.getByLabelText('Country'));
//   // });
// });

import downloadAuthFile from '@libs/downloadAuthFile';
import { MantineProvider } from '@mantine/core';
import EducationExpertise from '@pages/auth/users/profile/educationExpertise';
import { fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';

// Mock downloadAuthFile
vi.mock('@libs/downloadAuthFile', () => ({
  __esModule: true,
  default: vi.fn(),
}));

// Mock Translation component
vi.mock('@components/Translation', () => ({
  __esModule: true,
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

// Fix ResizeObserver error
beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

const userData = {
  email: 'test@example.com',
  date_of_birth: '1990-01-01',
  date_joined: '2020-01-01T00:00:00Z',
  last_login: '2024-01-01T00:00:00Z',
  is_email_verified: true,
  first_name: 'John',
  last_name: 'Doe',
  gender: 'male' as const,
  irc_count: { total: 0, completed: 0, pending: 0, details: [] },
  phone_number: '1234567890',
  country: 'USA',
  city: 'Boston',
  address: {
    permanent: {
      profile: 1,
      country: 'USA',
      state: 'MA',
      city: 'Boston',
      street_address: '123 Main St',
      address_type: 'permanent',
      house_number: '123',
    },
    temporary: {
      profile: 1,
      country: 'USA',
      state: 'MA',
      city: 'Boston',
      street_address: '123 Main St',
      address_type: 'temporary',
      house_number: '123',
    },
  },
  postal_code: '02139',
  profile_image: '',
  is_active: true,
  is_staff: false,
  is_superuser: false,
  groups: [],
  user_permissions: [],
  educations: [
    {
      id: 1,
      institution: 'MIT',
      profile: 1,
      highest_degree: 'Bachelor',
      program_name: 'Computer Science',
      completion_year: 2012,
      country: 'USA',
      state: 'MA',
      city: 'Cambridge',
      address: '77 Massachusetts Ave',
      files: [{ id: 1, title: 'Diploma', file: 'file-url-1' }],
    },
  ],
  technical_expertise: [
    { id: 1, name: 'React' },
    { id: 2, name: 'TypeScript' },
  ],
  training_certificates: [
    {
      id: 1,
      label: 'AWS Certified',
      profile: 1,
      training_certificate: 1,
      files: [{ id: 1, title: 'Certificate', file: 'file-url-2' }],
    },
  ],
  languages: [
    { id: 1, profile: 1, language: 'English', proficiency: 'Fluent' },
    { id: 2, profile: 1, language: 'Spanish', proficiency: 'Intermediate' },
  ],
  publications: '',
  orcid: '0000-0001-2345-6789',
  laboratory_practice_training: '',
  institutions: [],
};

describe('EducationExpertise Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderComponent = (data = userData) =>
    render(
      <MantineProvider theme={{}}>
        <EducationExpertise userData={data} />
      </MantineProvider>,
    );

  test('renders all sections and values correctly', () => {
    renderComponent();

    // Section headings
    expect(
      screen.getByText('userProfile.sectionTitle.education_expertise'),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'userProfile.sectionSubTitle.highest_educational_qualification',
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText('userProfile.sectionSubTitle.technical_expertise'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('userProfile.sectionSubTitle.training_certification'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('userProfile.sectionSubTitle.languages'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('userProfile.sectionSubTitle.orcid'),
    ).toBeInTheDocument();

    // Values
    expect(screen.getByText('MIT')).toBeInTheDocument();
    expect(screen.getByText('Computer Science')).toBeInTheDocument();
    expect(screen.getByText('USA')).toBeInTheDocument();

    expect(screen.getByText('React')).toBeInTheDocument();
    expect(screen.getByText('TypeScript')).toBeInTheDocument();

    expect(screen.getByText('AWS Certified')).toBeInTheDocument();
    expect(screen.getByText('Certificate')).toBeInTheDocument();

    expect(screen.getByText('English')).toBeInTheDocument();
    expect(screen.getByText('Spanish')).toBeInTheDocument();

    expect(screen.getByText('0000-0001-2345-6789')).toBeInTheDocument();
  });

  test('calls downloadAuthFile when clicking education badge', () => {
    renderComponent();
    fireEvent.click(screen.getByText('Diploma'));

    expect(downloadAuthFile).toHaveBeenCalledWith('file-url-1');
  });

  test('calls downloadAuthFile when clicking training badge', () => {
    renderComponent();
    fireEvent.click(screen.getByText('Certificate'));

    expect(downloadAuthFile).toHaveBeenCalledWith('file-url-2');
  });

  test('renders fallback text for empty values', () => {
    const emptyUserData = {
      ...userData,
      educations: [],
      technical_expertise: [],
      training_certificates: [],
      languages: [],
      orcid: '',
    };

    renderComponent(emptyUserData);

    // Fallback values like '-' or 'None'
    expect(screen.getAllByText('-').length).toBeGreaterThan(0);
    expect(screen.getAllByText('None').length).toBeGreaterThan(0);
  });
});
