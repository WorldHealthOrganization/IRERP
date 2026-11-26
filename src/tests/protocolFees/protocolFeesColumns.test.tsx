import { IProtocolFeeItem } from '@/interface/protocol.interface';
import useProtocolFeesColumns from '@/pages/auth/protocolFees/protocolFeesColumns';
import { TestProvider } from '@/tests/component/TestProvider';
import { render, renderHook, screen } from '@testing-library/react';
import { PropsWithChildren } from 'react';
import { MemoryRouter } from 'react-router-dom';

const row = {
  id: 7,
  protocol_num: '5000260531',
  scientific_title: 'Barriers to Community CPR Training',
  protocol_type: 'Observational',
  submission_type: 'New Submission',
  primary_investigators: [
    {
      id: '1',
      fullname: 'Mandeep Pathak',
      email: 'mandeep@example.com',
      phone: '9800000001',
      affiliation: ['Bayalpata Provincial Hospital'],
    },
  ],
  created_by: { fullname: 'Sita Rai', email: 'sita@example.com', image: '' },
  payment: {
    id: 3,
    payment_status: 'pending',
    payment_method: 'bank_transfer',
    currency: 'NPR',
    transaction_amount: '5000',
    transaction_date: '2026-09-12',
    deposited_by: 'Ram Thapa',
    payment_proof: [{ id: 1, file: '/media/proof.pdf', title: 'voucher.pdf' }],
  },
  research_team: { members: [] },
  routing_reason: '',
} as unknown as IProtocolFeeItem;

const wrapper = ({ children }: PropsWithChildren) => (
  <TestProvider>
    <MemoryRouter>{children}</MemoryRouter>
  </TestProvider>
);

function renderCell(id: string, original: IProtocolFeeItem = row) {
  const columns = renderHook(() => useProtocolFeesColumns(), { wrapper }).result
    .current;
  const column = columns.find((c) => c.id === id);
  const Cell = column?.cell as (props: unknown) => React.ReactNode;
  return render(<>{Cell({ row: { original } })}</>, { wrapper });
}

describe('protocolFeesColumns', () => {
  it('names the columns', () => {
    const columns = renderHook(() => useProtocolFeesColumns(), { wrapper })
      .result.current;
    expect(columns.map((c) => c.header)).toEqual([
      'S.N',
      'Protocol',
      'Principal investigator',
      'Payment',
      'Amount & Proof',
      'Deposited by',
      'Action',
    ]);
  });

  it('shows full PI details', () => {
    renderCell('principal_investigator');
    expect(screen.getByText('Mandeep Pathak')).toBeInTheDocument();
    expect(
      screen.getByText('Bayalpata Provincial Hospital'),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('mandeep@example.com')).toBeInTheDocument();
  });

  it('falls back to the submitter without a PI', () => {
    renderCell('principal_investigator', {
      ...row,
      primary_investigators: [],
    } as unknown as IProtocolFeeItem);
    expect(screen.getByText('Sita Rai')).toBeInTheDocument();
    expect(screen.getByText('Submitter')).toBeInTheDocument();
  });

  it('shows the payment status with its method', () => {
    renderCell('payment');
    expect(screen.getByText('Bank Transfer')).toBeInTheDocument();
  });

  it('notes a reverted verification under the status', () => {
    renderCell('payment', {
      ...row,
      payment: { ...row.payment, is_reverted: true },
    } as unknown as IProtocolFeeItem);
    expect(screen.getByTestId('payment-reverted')).toHaveTextContent(
      'Verification reverted',
    );
  });

  it('shows the amount and proof files', () => {
    renderCell('payment_proof');
    expect(screen.getByText('NPR 5,000')).toBeInTheDocument();
    expect(screen.getByText('voucher.pdf')).toBeInTheDocument();
  });

  it('says when there is no proof', () => {
    renderCell('payment_proof', {
      ...row,
      payment: { ...row.payment, payment_proof: [] },
    } as unknown as IProtocolFeeItem);
    expect(screen.getByText('No proof uploaded')).toBeInTheDocument();
  });

  it('shows the depositor and date', () => {
    renderCell('deposited_by');
    expect(screen.getByText('Ram Thapa')).toBeInTheDocument();
  });
});
