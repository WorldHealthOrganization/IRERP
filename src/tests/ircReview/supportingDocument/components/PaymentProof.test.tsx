import { IRC } from '@/interface/irc.interface';
import { TestProvider } from '@/tests/component/TestProvider';
import PaymentProof from '@pages/auth/ircReview/supportingDocuments/components/PaymentProof';
import { fireEvent, render, screen } from '@testing-library/react';
import { UploadResponse } from '@utils/uploadFile';
import { beforeEach, describe, it, vi } from 'vitest';

// Mock download function
import downloadAuthFile from '@libs/downloadAuthFile';
vi.mock('@libs/downloadAuthFile', () => ({
  __esModule: true,
  default: vi.fn(),
}));
const mockDownload = downloadAuthFile as unknown as ReturnType<typeof vi.fn>;

// Mock useParams
vi.mock('react-router-dom', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router-dom')>()),
  useParams: () => ({ id: 'irc-123' }),
}));

// Mock useRolePermission
vi.mock('@utils/rolePermissions', () => ({
  useRolePermission: () => ({ isSuperAdmin: true }),
}));

// Mock follow-up hook
vi.mock('../../utils/useFollowUpHook', () => ({
  __esModule: true,
  default: () => ({
    canMarkFollowUp: () => true,
    canUpdateFollowUp: () => true,
    followUpWithField: () => ({
      status: 'pending',
      submitted: true,
      fields: [],
    }),
  }),
}));

describe('PaymentProof component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const mockPaymentProof: UploadResponse[] = [
    {
      id: 'mock-id-1',
      file: 'https://example.com/payment-proof.pdf',
      title: 'Payment Receipt',
      created_at: '2025-06-25T12:00:00Z',
    },
  ];

  const mockIrcDetails: Partial<IRC> = {
    irc_status: 'pending_approval',
    under_renewal: false,
    supporting_document: {
      id: 'mock-supporting-doc-id',
      submission_notes: '',
      irc: 'irc-123',
      commitment_letter: [],
      payment_proof: [],
      currency: '$',
      paid_amount: 1234,
      // @ts-expect-error fix later
      invoice: [],
      other_documents: [],
    },
  };

  it('renders and triggers download on button click', () => {
    render(
      <TestProvider>
        <PaymentProof
          paymentProof={mockPaymentProof}
          ircDetails={mockIrcDetails as IRC}
        />
      </TestProvider>,
    );

    const btn = screen.getByRole('button', { name: /payment proof/i });
    expect(btn).toBeInTheDocument();

    fireEvent.click(btn);
    expect(mockDownload).toHaveBeenCalledWith(
      'https://example.com/payment-proof.pdf',
    );
  });

  it('displays payment amount', () => {
    render(
      <TestProvider>
        <PaymentProof
          paymentProof={mockPaymentProof}
          ircDetails={mockIrcDetails as IRC}
        />
      </TestProvider>,
    );
    expect(screen.getByText('$ 1,234')).toBeInTheDocument();
  });
});
