import { TestProvider } from '@/tests/component/TestProvider';
import { render, screen } from '@testing-library/react';
import { vi, type Mock } from 'vitest';

// 🧪 Mock react-router-dom
vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>(
      'react-router-dom',
    );
  return {
    ...actual,
    useParams: () => ({ id: '123' }),
  };
});

// 🧪 Mock useIrc
vi.mock('@hooks/useIrc', () => ({
  __esModule: true,
  default: vi.fn(),
}));

import useIrc from '@hooks/useIrc';
import ContactPersonFields from '@pages/auth/ircReview/ircDetails/ContactPersonFields';

describe('ContactPersonFields', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders contact person details when available', () => {
    (useIrc as unknown as Mock).mockReturnValue({
      data: {
        data: {
          contact_person: {
            first_name: 'John',
            middle_name: 'M.',
            last_name: 'Doe',
            honorific: 'Dr.',
            email: 'john.doe@example.com',
            phone: '123-4567890',
          },
        },
      },
    });

    render(
      <TestProvider>
        <ContactPersonFields />
      </TestProvider>,
    );

    expect(screen.getByText('Full name')).toBeInTheDocument();
    expect(screen.getByText('John M. Doe')).toBeInTheDocument();

    expect(screen.getByText('Designation')).toBeInTheDocument();
    expect(screen.getByText('Dr.')).toBeInTheDocument();

    expect(screen.getByText('Email')).toBeInTheDocument();
    expect(screen.getByText('john.doe@example.com')).toBeInTheDocument();

    expect(screen.getByText('Phone')).toBeInTheDocument();
    expect(screen.getByText('123 4567890')).toBeInTheDocument(); // replaces hyphen
  });

  it('renders dashes when contact person is not available', () => {
    (useIrc as unknown as Mock).mockReturnValue({
      data: {
        data: {},
      },
    });

    render(
      <TestProvider>
        <ContactPersonFields />
      </TestProvider>,
    );

    expect(screen.getByText('Full name')).toBeInTheDocument();
    expect(screen.getAllByText('-')).toHaveLength(4);
  });
});
