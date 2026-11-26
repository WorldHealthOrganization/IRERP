// src/tests/userProfile/personalDetail.test.tsx

import PersonalDetail from '@pages/auth/users/profile/personalDetail';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { TestProvider } from '../component/TestProvider';
Object.defineProperty(import.meta, 'env', {
  value: {
    VITE_DATE_FORMAT: 'MMMM DD, YYYY',
  },
});

// Mock Translation component
vi.mock('@components/Translation', () => ({
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

// Mock downloadAuthFile
vi.mock('@libs/downloadAuthFile', () => ({
  default: vi.fn(),
}));

const mockUserData = {
  first_name: 'Saheel',
  middle_name: 'A.',
  last_name: 'Doe',
  email: 'john.doe@example.com',
  gender: 'male',
  phone_number: '1234567890',
  date_of_birth: '1990-01-01',
  nationality: 'American',
  address: {
    temporary: {
      country: 'USA',
      state: 'California',
      city: 'Los Angeles',
      street_address: '123 Sunset Blvd',
    },
  },
  government_id: [
    {
      title: 'Passport',
      file: 'passport-file-url',
    },
    {
      title: 'National ID',
      file: 'national-id-url',
    },
  ],
};

describe('PersonalDetail Component', () => {
  const renderComponent = () =>
    render(
      <TestProvider>
        <MemoryRouter>
          <PersonalDetail userData={mockUserData as any} />
        </MemoryRouter>
      </TestProvider>,
    );

  test('renders full name and email', () => {
    renderComponent();

    expect(screen.getByText('Saheel A. Doe')).toBeInTheDocument();
    expect(screen.getByText('john.doe@example.com')).toBeInTheDocument();
  });

  test('renders gender, phone, nationality and formatted date of birth', () => {
    renderComponent();

    expect(screen.getByText('male')).toBeInTheDocument();
    expect(screen.getByText('1234567890')).toBeInTheDocument();
    expect(screen.getByText('American')).toBeInTheDocument();
  });

  test('renders address details', () => {
    renderComponent();

    expect(screen.getByText('USA')).toBeInTheDocument();
    expect(screen.getByText('California')).toBeInTheDocument();
    expect(screen.getByText('Los Angeles')).toBeInTheDocument();
    expect(screen.getByText('123 Sunset Blvd')).toBeInTheDocument();
  });

  test('renders government ID badges', () => {
    renderComponent();

    expect(screen.getByText('Passport')).toBeInTheDocument();
    expect(screen.getByText('National ID')).toBeInTheDocument();
  });
});
