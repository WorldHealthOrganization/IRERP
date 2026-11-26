import { TestProvider } from '@/tests/component/TestProvider';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';

// 🧪 Mock react-router-dom's useParams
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
import DirectorFields from '@pages/auth/ircReview/ircDetails/DirectorFields';

describe('DirectorFields', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders director details when available', () => {
    (useIrc as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
      data: {
        data: {
          director: {
            first_name: 'Alice',
            middle_name: 'B.',
            last_name: 'Carson',
            honorific: 'Prof.',
            email: 'alice.carson@example.com',
            phone: '123-4567890',
          },
        },
      },
    });

    render(
      <TestProvider>
        <DirectorFields />
      </TestProvider>,
    );

    expect(screen.getByText('Full name')).toBeInTheDocument();
    expect(screen.getByText('Alice B. Carson')).toBeInTheDocument();

    expect(screen.getByText('Designation')).toBeInTheDocument();
    expect(screen.getByText('Prof.')).toBeInTheDocument();

    expect(screen.getByText('Email')).toBeInTheDocument();
    expect(screen.getByText('alice.carson@example.com')).toBeInTheDocument();

    expect(screen.getByText('Phone')).toBeInTheDocument();
    expect(screen.getByText('123 4567890')).toBeInTheDocument(); // Hyphen replaced
  });

  it('renders fallback dashes when director info is missing', () => {
    (useIrc as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
      data: {
        data: {
          director: undefined,
        },
      },
    });

    render(
      <TestProvider>
        <DirectorFields />
      </TestProvider>,
    );

    const dashTexts = screen.getAllByText('-');
    expect(dashTexts).toHaveLength(4); // name, designation, email, phone
  });
});
