import { PAYMENT_STATUS } from '@/constants/protocols';
import { IProtocolFeeItem } from '@/interface/protocol.interface';
import AccountUserPaymentVerificationModal from '@/pages/auth/protocolFees/accountUserPaymentVerificationModal';
import { TestProvider } from '@/tests/component/TestProvider';
import useFetch from '@hooks/useFetch';
import { fireEvent, render, screen } from '@testing-library/react';
import { vi, type Mock } from 'vitest';

vi.mock('@hooks/useFetch');

const mutate = vi.fn();

const payment = (status: PAYMENT_STATUS) =>
  ({
    id: 3,
    payment_status: status,
    payment_method: 'bank_transfer',
    currency: 'NPR',
    transaction_amount: '5000',
    deposited_by: 'Pragya Maharjan',
  }) as unknown as IProtocolFeeItem['payment'];

const renderModal = (status: PAYMENT_STATUS) =>
  render(
    <TestProvider>
      <AccountUserPaymentVerificationModal
        payment={payment(status)}
        protocol_num="5020260531"
      />
    </TestProvider>,
  );

beforeEach(() => {
  mutate.mockReset();
  (useFetch as unknown as Mock).mockReturnValue({
    mutate,
    isPending: false,
  } as unknown as ReturnType<typeof useFetch>);
});

describe('Payment verification popup', () => {
  it('reverts a verified payment to pending with the reason', () => {
    renderModal(PAYMENT_STATUS.VERIFIED);
    expect(screen.getByText('Revert Payment Verification')).toBeInTheDocument();
    expect(screen.getByTestId('payment-status-change')).toHaveTextContent(
      'VerifiedPending',
    );
    expect(screen.getByTestId('payment-verification-modal')).toHaveTextContent(
      'NPR 5,000.00',
    );
    fireEvent.change(
      screen.getByLabelText('Reason for correction (optional)'),
      {
        target: { value: 'Wrong receipt' },
      },
    );
    fireEvent.click(screen.getByText('Revert to Pending'));
    expect(mutate).toHaveBeenCalledWith({
      status: PAYMENT_STATUS.PENDING,
      remarks: 'Wrong receipt',
    });
  });

  it('verifies a pending payment', () => {
    renderModal(PAYMENT_STATUS.PENDING);
    expect(screen.getByText('Verify Payment')).toBeInTheDocument();
    expect(screen.queryByTestId('payment-status-change')).toBeNull();
    expect(
      screen.queryByLabelText('Reason for correction (optional)'),
    ).toBeNull();
    fireEvent.click(screen.getByText('Confirm Verification'));
    expect(mutate).toHaveBeenCalledWith({ status: PAYMENT_STATUS.VERIFIED });
  });
});
