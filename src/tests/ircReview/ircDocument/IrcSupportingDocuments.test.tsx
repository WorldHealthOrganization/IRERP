import { TestProvider } from '@/tests/component/TestProvider';
import useIrc from '@hooks/useIrc';
import IrcSupportingDocuments from '@pages/auth/ircReview/supportingDocuments';
import { render, screen } from '@testing-library/react';
import { useSelector } from 'react-redux';
import { MemoryRouter, useParams } from 'react-router-dom';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  test,
  vi,
  type Mock,
} from 'vitest';

// ✅ Mock dependencies correctly (no Provider override)
vi.mock('react-router-dom', async () => ({
  ...(await vi.importActual<typeof import('react-router-dom')>(
    'react-router-dom',
  )),
  useParams: vi.fn(),
}));

vi.mock('react-redux', async () => {
  const actual =
    await vi.importActual<typeof import('react-redux')>('react-redux');
  return {
    ...actual,
    useSelector: vi.fn(),
    // ❌ Don't override Provider here
  };
});

vi.mock('@hooks/useIrc', () => ({
  default: vi.fn(),
}));

vi.mock('@components/ProtectedImage', () => ({
  default: ({ src }: { src: string }) => (
    <div data-testid="protected-image">{src}</div>
  ),
}));

vi.mock(
  '@pages/auth/ircReview/supportingDocuments/components/commitmentLetter',
  () => ({
    default: () => <div>Commitment Letter Component</div>,
  }),
);

vi.mock(
  '@pages/auth/ircReview/supportingDocuments/components/PaymentProof',
  () => ({
    default: () => <div>Payment Proof Component</div>,
  }),
);

vi.mock('@mantine/core', async () => {
  const actual =
    await vi.importActual<typeof import('@mantine/core')>('@mantine/core');
  return {
    ...actual,
    Card: ({ children }: { children: React.ReactNode }) => (
      <div data-testid="card">{children}</div>
    ),
    Grid: ({ children }: { children: React.ReactNode }) => (
      <div data-testid="grid">{children}</div>
    ),
    Group: ({ children }: { children: React.ReactNode }) => (
      <div data-testid="group">{children}</div>
    ),
    Text: ({ children }: { children: React.ReactNode }) => (
      <div data-testid="text">{children}</div>
    ),
  };
});

vi.mock('@tabler/icons-react', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@tabler/icons-react')>()),
  IconNotes: () => <div data-testid="icon-notes" />,
}));

// ✅ Reset mocks after each test
afterEach(() => {
  vi.clearAllMocks();
});

describe('IrcSupportingDocuments Component', () => {
  const mockIrcData = {
    data: {
      data: {
        supporting_document: {
          payment_proof: [
            { id: 1, file: 'payment1.pdf', title: 'Payment 1' },
            { id: 2, file: 'payment2.pdf', title: 'Payment 2' },
          ],
          commitment_letter: [
            { id: 1, file: 'letter1.pdf', title: 'Letter 1' },
          ],
          meeting_room_photos: [
            { id: 1, file: 'room1.jpg', title: 'Room 1' },
            { id: 2, file: 'room2.mp4', title: 'Room 2 Video' },
          ],
          office_photos: [{ id: 1, file: 'office1.jpg', title: 'Office 1' }],
          storage_facility_photos: [
            { id: 1, file: 'storage1.jpg', title: 'Storage 1' },
          ],
        },
        renewal_commitment_letter: [
          { id: 3, file: 'renewal-letter.pdf', title: 'Renewal Letter' },
        ],
      },
    },
  };

  beforeEach(() => {
    (useParams as unknown as Mock).mockReturnValue({ id: '123' });
    (useSelector as unknown as Mock).mockReturnValue([]); // Default no renewals
  });

  const renderComponent = (ircData = mockIrcData, renewals = []) => {
    // Not `...Once`: the component re-renders, and every render must get data.
    (useIrc as unknown as Mock).mockReturnValue({
      data: ircData,
      isLoading: false,
      isError: false,
    });

    (useSelector as unknown as Mock).mockReturnValue(renewals);

    return render(
      <TestProvider>
        <MemoryRouter>
          <IrcSupportingDocuments />
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('renders without crashing', () => {
    renderComponent();
    expect(screen.getByTestId('grid')).toBeInTheDocument();
  });

  test('does not render sections when no data available', () => {
    const emptyData = {
      data: {
        data: {
          supporting_document: {
            payment_proof: [],
            commitment_letter: [],
            meeting_room_photos: [],
            office_photos: [],
            storage_facility_photos: [],
          },
        },
      },
    } as unknown as typeof mockIrcData;

    renderComponent(emptyData);
    expect(screen.queryByText('Meeting Rooms')).not.toBeInTheDocument();
    expect(screen.queryByText('Office Space')).not.toBeInTheDocument();
    expect(screen.queryByText('Storage facilities')).not.toBeInTheDocument();
  });
});
