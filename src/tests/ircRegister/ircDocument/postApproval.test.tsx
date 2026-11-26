import { fireEvent, render, screen } from '@testing-library/react';
import { useSearchParams } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';

// Mock hooks
vi.mock('@hooks/useIrc', () => ({
  __esModule: true,
  default: vi.fn(),
}));

vi.mock('@hooks/useAppSettings', () => ({
  usePlatformSettings: vi.fn(),
}));

vi.mock('@libs/downloadAuthFile', () => ({
  __esModule: true,
  default: vi.fn(),
}));

// Mock router
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();
  return {
    ...actual,
    useSearchParams: vi.fn(),
  };
});

import { TestProvider } from '@/tests/component/TestProvider';
import { usePlatformSettings } from '@hooks/useAppSettings';
import useIrc from '@hooks/useIrc';
import downloadAuthFile from '@libs/downloadAuthFile';
import PostApproval from '@pages/auth/ircRegister/ircDocument/components/PostApproval';

describe('<PostApproval />', () => {
  const mockSearchParams = new URLSearchParams({ id: '123' });

  beforeEach(() => {
    vi.clearAllMocks();

    (useSearchParams as unknown as Mock).mockReturnValue([mockSearchParams]);

    (usePlatformSettings as Mock).mockReturnValue({
      settings: {
        erc_name: 'MockIRC',
      },
    });

    (useIrc as Mock).mockReturnValue({
      data: {
        data: {
          is_new_irc: true,
          supporting_document: {
            commitment_letter: [
              {
                file: 'http://example.com/commitment.pdf',
              },
            ],
            payment_proof: [
              {
                file: 'http://example.com/payment1.pdf',
              },
              {
                file: 'http://example.com/payment2.pdf',
              },
            ],
          },
        },
      },
      isLoading: false,
    });
  });

  it('renders commitment letter and payment proof buttons', () => {
    render(
      <TestProvider>
        <PostApproval />
      </TestProvider>,
    );

    expect(screen.getByText(/Commitment Letter/i)).toBeInTheDocument();
    expect(screen.getByText(/Upload a signed letter/i)).toBeInTheDocument();

    const fileButtons = screen.getAllByRole('button', {
      name: /Uploaded File/i,
    });
    expect(fileButtons.length).toBe(3); // 1 commitment + 2 payment
  });

  it('calls downloadAuthFile when clicking on commitment letter', () => {
    render(
      <TestProvider>
        <PostApproval />
      </TestProvider>,
    );

    const buttons = screen.getAllByRole('button', { name: /Uploaded File/i });
    fireEvent.click(buttons[0]);

    expect(downloadAuthFile).toHaveBeenCalledWith(
      'http://example.com/commitment.pdf',
    );
  });

  it('calls downloadAuthFile for each payment proof file', () => {
    render(
      <TestProvider>
        <PostApproval />
      </TestProvider>,
    );

    const buttons = screen.getAllByRole('button', { name: /Uploaded File/i });

    fireEvent.click(buttons[1]);
    expect(downloadAuthFile).toHaveBeenCalledWith(
      'http://example.com/payment1.pdf',
    );

    fireEvent.click(buttons[2]);
    expect(downloadAuthFile).toHaveBeenCalledWith(
      'http://example.com/payment2.pdf',
    );
  });

  it('does not render sections if no documents exist', () => {
    (useIrc as Mock).mockReturnValue({
      data: {
        data: {
          is_new_irc: false,
          supporting_document: {
            commitment_letter: [],
            payment_proof: [],
          },
        },
      },
      isLoading: false,
    });

    render(
      <TestProvider>
        <PostApproval />
      </TestProvider>,
    );

    expect(screen.queryByText(/Commitment Letter/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Upload Payment Proof/i)).not.toBeInTheDocument();
  });
});
