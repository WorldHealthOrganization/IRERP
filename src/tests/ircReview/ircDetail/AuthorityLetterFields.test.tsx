import { TestProvider } from '@/tests/component/TestProvider';
import { fireEvent, render, screen } from '@testing-library/react';
import { Mock, vi } from 'vitest';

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

// 🧪 Mock downloadAuthFile
vi.mock('@libs/downloadAuthFile', () => ({
  __esModule: true,
  default: vi.fn(),
}));

import useIrc from '@hooks/useIrc';
import downloadAuthFile from '@libs/downloadAuthFile';
import AuthorityLetterFields from '@pages/auth/ircReview/ircDetails/AuthorityLetterFields';

describe('AuthorityLetterFields', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders badge and handles download on click', () => {
    const mockFile = 'authority_letter.pdf';

    (useIrc as unknown as Mock).mockReturnValue({
      data: {
        data: {
          authority_letter: [{ file: mockFile }],
        },
      },
    });

    render(
      <TestProvider>
        <AuthorityLetterFields />
      </TestProvider>,
    );

    const badge = screen.getByText('Authority Letter');
    expect(badge).toBeInTheDocument();

    fireEvent.click(badge);
    expect(downloadAuthFile).toHaveBeenCalledWith(mockFile);
  });

  it('does not render badge if authority_letter is empty', () => {
    (useIrc as unknown as Mock).mockReturnValue({
      data: {
        data: {
          authority_letter: [],
        },
      },
    });

    render(
      <TestProvider>
        <AuthorityLetterFields />
      </TestProvider>,
    );

    expect(screen.queryByText('Authority Letter')).not.toBeInTheDocument();
  });

  it('does not render badge if authority_letter is undefined', () => {
    (useIrc as unknown as Mock).mockReturnValue({
      data: {
        data: {},
      },
    });

    render(
      <TestProvider>
        <AuthorityLetterFields />
      </TestProvider>,
    );

    expect(screen.queryByText('Authority Letter')).not.toBeInTheDocument();
  });
});
