import { TestProvider } from '@/tests/component/TestProvider';
import { TUser } from '@/validations/user.validation';
import PersonalDetail from '@pages/auth/users/profile/personalDetail';
import { fireEvent, render, screen } from '@testing-library/react';
import { vi, type Mock } from 'vitest';

// Mock Translation to return the tkey directly
vi.mock('@components/Translation', () => ({
  default: ({ tkey }: { tkey: string }) => <>{tkey}</>,
}));

// Mock downloadAuthFile
import downloadAuthFile from '@libs/downloadAuthFile';
vi.mock('@libs/downloadAuthFile', () => ({
  __esModule: true,
  default: vi.fn(),
}));
const mockDownload = downloadAuthFile as Mock;

const mockUser: TUser = {
  first_name: 'John',
  middle_name: 'H.',
  last_name: 'Doe',
  email: 'john@example.com',
  gender: 'male',
  phone_number: '1234567890',
  date_of_birth: '1990-01-01',
  nationality: 'Nepali',
  address: {
    temporary: {
      country: 'Nepal',
      state: 'Bagmati',
      city: 'Kathmandu',
      street_address: '123 Main St',
    },
  },
  government_id: [
    {
      file: 'https://example.com/test-id.pdf',
      title: 'Citizenship Front',
    },
  ],
} as TUser;

describe('PersonalDetail Component', () => {
  // it('renders all personal details correctly', () => {
  //   render(
  //     <TestProvider>
  //       <PersonalDetail userData={mockUser} />
  //     </TestProvider>,
  //   );

  //   expect(screen.getByText('John H. Doe')).toBeInTheDocument();
  //   expect(screen.getByText('john@example.com')).toBeInTheDocument();
  //   expect(screen.getByText('Male')).toBeInTheDocument();
  //   expect(screen.getByText('1234567890')).toBeInTheDocument();
  //   expect(screen.getByText('January 01, 1990')).toBeInTheDocument();
  //   expect(screen.getByText('Nepali')).toBeInTheDocument();
  //   expect(screen.getByText('Nepal')).toBeInTheDocument();
  //   expect(screen.getByText('Bagmati')).toBeInTheDocument();
  //   expect(screen.getByText('Kathmandu')).toBeInTheDocument();
  //   expect(screen.getByText('123 Main St')).toBeInTheDocument();
  //   expect(screen.getByText('Citizenship Front')).toBeInTheDocument();
  // });

  it('previews the file when its badge is clicked', () => {
    render(
      <TestProvider>
        <PersonalDetail userData={mockUser} />
      </TestProvider>,
    );

    const badge = screen.getByText('Citizenship Front');
    fireEvent.click(badge);
    expect(mockDownload).toHaveBeenCalledWith(
      'https://example.com/test-id.pdf',
      'preview',
      'Citizenship Front',
    );
  });

  it('handles missing values gracefully', () => {
    const emptyUser = {} as TUser;
    render(
      <TestProvider>
        <PersonalDetail userData={emptyUser} />
      </TestProvider>,
    );

    // Check fallback text `'-'`
    expect(screen.getAllByText('-').length).toBeGreaterThan(0);
  });
});
