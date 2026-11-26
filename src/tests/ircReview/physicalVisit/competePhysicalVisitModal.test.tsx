import { TestProvider } from '@/tests/component/TestProvider';
import CompletePhysicalVisit from '@pages/auth/ircReview/physicalVisit/competePhysicalVisitModal';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

// Mock Translation component
vi.mock('@components/Translation', () => ({
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

// Mock App Settings hook
vi.mock('@pages/auth/settings/platformConfig/hooks/AppSetting', () => ({
  useAppSettings: () => ({
    settings: {
      payment_for_physical_visit: true,
    },
    refetch: vi.fn(),
  }),
}));

// Mock modals
vi.mock('@mantine/modals', () => ({
  modals: {
    close: vi.fn(),
  },
}));

// Optional: Mock FormElements if causing issues
// vi.mock('@components/Form/Elements', () => ({
//   default: () => <div>FormElement</div>,
// }));

describe('CompletePhysicalVisit', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders all base form elements', () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <CompletePhysicalVisit />
        </MemoryRouter>
      </TestProvider>,
    );

    // Title & Description
    expect(screen.getByText('completeModal.title')).toBeInTheDocument();
    expect(screen.getByText('completeModal.desc')).toBeInTheDocument();

    // Date input label
    expect(
      screen.getByText('completeModal.inputs.date.label'),
    ).toBeInTheDocument();

    // Visit performed by input
    expect(
      screen.getByText('completeModal.inputs.performedBy.label'),
    ).toBeInTheDocument();

    // Visit details textarea label
    expect(
      screen.getByText('completeModal.inputs.visitDetails.label'),
    ).toBeInTheDocument();

    // Attach document button
    expect(screen.getByText('Attach Documents')).toBeInTheDocument();

    // Back and Confirm buttons
    expect(screen.getByText('completeModal.button.back')).toBeInTheDocument();
    expect(
      screen.getByText('completeModal.button.confirm'),
    ).toBeInTheDocument();
  });

  // it('shows payment fields when switch is toggled on', () => {
  //   render(
  //     <TestProvider>
  //       <MemoryRouter>
  //         <CompletePhysicalVisit />
  //       </MemoryRouter>
  //     </TestProvider>,
  //   );

  //   const paymentToggle = screen.getByTestId('payment-switch');
  //   fireEvent.click(paymentToggle);

  //   expect(screen.getByText('Amount Paid')).toBeInTheDocument();
  //   expect(
  //     screen.getByText(
  //       'Specify the amount if the payment was made during the visit',
  //     ),
  //   ).toBeInTheDocument();
  // });

  // it('closes modal on cancel button click', () => {
  //   const { modals } = require('@mantine/modals');
  //   render(
  //     <TestProvider>
  //       <MemoryRouter>
  //         <CompletePhysicalVisit />
  //       </MemoryRouter>
  //     </TestProvider>,
  //   );

  //   fireEvent.click(screen.getByText('completeModal.button.back'));
  //   expect(modals.close).toHaveBeenCalledWith('complete-visit');
  // });
});
