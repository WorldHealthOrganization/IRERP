import { TestProvider } from '@/tests/component/TestProvider';
import ProofOfRegistrationFields from '@pages/auth/ircReview/ircDetails/ProofOfRegistrationFields';
import { fireEvent, render, screen } from '@testing-library/react';
import { MockInstance, vi } from 'vitest';

// 🧪 Mocks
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

vi.mock('@hooks/useIrc', () => {
  return {
    __esModule: true,
    default: vi.fn(), // define inside
  };
});

vi.mock('@libs/downloadAuthFile', () => {
  return {
    __esModule: true,
    default: vi.fn(), // define inside
  };
});

// 👇 After mocks are declared, import the mocked functions
import useIrc from '@hooks/useIrc';
import downloadAuthFile from '@libs/downloadAuthFile';

describe('ProofOfRegistrationFields', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders badge and triggers download on click', () => {
    const fileUrl = 'https://example.com/doc.pdf';

    (useIrc as unknown as MockInstance).mockReturnValue({
      data: {
        data: {
          irc_registration_document: [{ file: fileUrl }],
        },
      },
    });

    render(
      <TestProvider>
        <ProofOfRegistrationFields />
      </TestProvider>,
    );

    const badge = screen.getByText('Proof of Registration');
    expect(badge).toBeInTheDocument();

    fireEvent.click(badge);
    expect(downloadAuthFile).toHaveBeenCalledWith(fileUrl);
  });

  it('does not render badge if document list is empty', () => {
    (useIrc as unknown as MockInstance).mockReturnValue({
      data: {
        data: {
          irc_registration_document: [],
        },
      },
    });

    render(
      <TestProvider>
        <ProofOfRegistrationFields />
      </TestProvider>,
    );

    expect(screen.queryByText('Proof of Registration')).not.toBeInTheDocument();
  });

  it('does not render badge if irc_registration_document is undefined', () => {
    (useIrc as unknown as MockInstance).mockReturnValue({
      data: {
        data: {},
      },
    });

    render(
      <TestProvider>
        <ProofOfRegistrationFields />
      </TestProvider>,
    );

    expect(screen.queryByText('Proof of Registration')).not.toBeInTheDocument();
  });
});
