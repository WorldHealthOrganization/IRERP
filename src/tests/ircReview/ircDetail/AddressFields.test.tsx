import { TestProvider } from '@/tests/component/TestProvider';
import useIrc from '@hooks/useIrc';
import AddressFields from '@pages/auth/ircReview/ircDetails/AddressFields';
import { render, screen } from '@testing-library/react';
import { prettyJoinWithComma } from '@utils/stringUtils';
import { Mock, vi } from 'vitest';

// Mock useParams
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

// Mock useIrc
vi.mock('@hooks/useIrc', () => ({
  __esModule: true,
  default: vi.fn(),
}));

// Partial mock stringUtils
vi.mock('@utils/stringUtils', async () => {
  const actual = (await vi.importActual<typeof import('@utils/stringUtils')>(
    '@utils/stringUtils',
  )) as any;
  return {
    __esModule: true,
    ...actual,
    prettyJoinWithComma: vi.fn(
      () => 'Kathmandu, Bagmati, Nepal, XYZ Street, 101',
    ),
  };
});

describe('AddressFields', () => {
  beforeEach(() => vi.clearAllMocks());

  it('renders formatted address when data is available', () => {
    (useIrc as unknown as Mock).mockReturnValue({
      data: {
        data: {
          address: {
            country: 'Nepal',
            state: 'Bagmati',
            city: 'Kathmandu',
            street_address: 'XYZ Street',
          },
          room_no: '101',
        },
      },
    });

    render(
      <TestProvider>
        <AddressFields />
      </TestProvider>,
    );

    expect(
      screen.getByText('Kathmandu, Bagmati, Nepal, XYZ Street, 101'),
    ).toBeInTheDocument();
    expect(prettyJoinWithComma).toHaveBeenCalledWith(
      'Nepal',
      'Bagmati',
      'Kathmandu',
      'XYZ Street',
      '101',
    );
  });

  it('renders fallback "-" when address is missing', () => {
    (useIrc as unknown as Mock).mockReturnValue({
      data: { data: { address: null } },
    });

    render(
      <TestProvider>
        <AddressFields />
      </TestProvider>,
    );

    expect(screen.getByText('-')).toBeInTheDocument();
  });
});
