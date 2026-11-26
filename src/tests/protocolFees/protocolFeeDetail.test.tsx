import { IPayment, ISponsorAndBudget } from '@/interface/protocol.interface';
import PaymentDetails from '@/pages/auth/protocolFees/detailPage/components/paymentDetails';
import ProtocolFeeHeader from '@/pages/auth/protocolFees/detailPage/components/protocolFeeHeader';
import SponsorAndBudgetDetails from '@/pages/auth/protocolFees/detailPage/components/sponsorAndBudgetDetails';
import { formatMoney } from '@/pages/auth/protocolFees/detailPage/components/detail.utils';
import { TestProvider } from '@/tests/component/TestProvider';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

const payment = {
  id: 3,
  protocol: 7,
  payment_status: 'pending',
  payment_method: 'manual_deposit',
  currency: 'NPR',
  protocol_submission_fee: '5000',
  transaction_amount: '5000',
  transaction_date: '2026-08-05',
  deposited_by: 'Pragya Maharjan',
  protocol_submission_fee_remarks: 'Nepali Researcher Under 2 Lac',
  remarks: 'Paid',
  payment_proof: [{ id: 1, file: '/media/fee.pdf', title: 'NHRC FEE.pdf' }],
} as unknown as IPayment;

const budget = {
  is_self_sponsored: true,
  total_budget: 5000,
  total_budget_currency: 'NPR',
  source_of_funding: '',
  self_funding_local_budget_currency: '',
  is_secondary_sponsor: false,
  sponsors: [],
  budget_breakdown:
    '<p>Ethical review fee: NPR 5000</p><p>All other researchers will work voluntarily.</p>',
} as unknown as ISponsorAndBudget;

const renderUi = (ui: React.ReactNode) =>
  render(
    <TestProvider>
      <MemoryRouter>{ui}</MemoryRouter>
    </TestProvider>,
  );

describe('Protocol fee details', () => {
  it('formats money', () => {
    expect(formatMoney('5000', 'NPR')).toBe('NPR 5,000.00');
    expect(formatMoney(5000, 'NPR', false)).toBe('NPR 5,000');
    expect(formatMoney(null, 'NPR')).toBeNull();
  });

  it('shows the status, method, title and key figures', () => {
    const onVerify = vi.fn();
    renderUi(
      <ProtocolFeeHeader
        payment={payment}
        sponsorAndBudget={budget}
        protocolNum="5020260531"
        onVerifyModalOpen={onVerify}
      />,
    );
    expect(screen.getByText('Protocol Fee Details')).toBeInTheDocument();
    expect(screen.getByText('5020260531')).toBeInTheDocument();
    const stats = screen.getByTestId('fee-stats');
    expect(stats).toHaveTextContent('NPR 5,000.00');
    expect(stats).toHaveTextContent('Self-sponsored');
    expect(stats).toHaveTextContent('NPR 5,000');
    screen.getByText('Verify Payment').click();
    expect(onVerify).toHaveBeenCalled();
  });

  it('shows payment information, proof and remarks', () => {
    renderUi(<PaymentDetails payment={payment} />);
    expect(screen.getByText('Pragya Maharjan')).toBeInTheDocument();
    expect(screen.getByText('Payment proof (1)')).toBeInTheDocument();
    expect(screen.getByTestId('payment-proof-file')).toHaveTextContent(
      'NHRC FEE.pdfPayment receipt · PDF document',
    );
    expect(
      screen.getByText('Nepali Researcher Under 2 Lac'),
    ).toBeInTheDocument();
    expect(screen.getByText('Paid')).toBeInTheDocument();
  });

  it('shows a reverted verification even without a reason', () => {
    const reverted = {
      ...payment,
      is_reverted: true,
      verifier_remarks: null,
      verified_date: '2026-09-01',
      updated_by: {
        fullname: 'Account User',
        email: 'acc@example.com',
        image: '',
        role: 'account',
      },
    } as unknown as IPayment;
    renderUi(<PaymentDetails payment={reverted} />);
    expect(screen.getByTestId('payment-reverted')).toHaveTextContent(
      'Account User',
    );
    expect(screen.getByTestId('payment-reverted')).toHaveTextContent(
      'No reason given',
    );
  });

  it('tags the header when a verification was reverted', () => {
    renderUi(
      <ProtocolFeeHeader
        payment={{ ...payment, is_reverted: true } as IPayment}
        protocolNum="5020260531"
        onVerifyModalOpen={() => {}}
      />,
    );
    expect(screen.getByText('Verification reverted')).toBeInTheDocument();
  });

  it('renders the budget breakdown as formatted text, not HTML source', () => {
    renderUi(<SponsorAndBudgetDetails data={budget} />);
    const breakdown = screen.getByTestId('budget-breakdown');
    expect(breakdown).toHaveTextContent('Ethical review fee: NPR 5000');
    expect(breakdown).not.toHaveTextContent('<p>');
  });
});
