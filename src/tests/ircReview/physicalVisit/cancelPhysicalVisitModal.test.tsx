import { TestProvider } from '@/tests/component/TestProvider';
import CancelPhysicalVisit from '@pages/auth/ircReview/physicalVisit/cancelPhysicalVisitModal';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

// Mock Mantine modals
vi.mock('@mantine/modals', () => ({
  modals: {
    close: vi.fn(),
  },
}));

// Mock Translation component
vi.mock('@components/Translation', () => ({
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

// Mock FormElements component (if imported, otherwise no mock needed)
// vi.mock('@components/Form/Elements', () => ({ default: () => <div>FormElements</div> }));

describe('CancelPhysicalVisit component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders form UI with all main elements', () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <CancelPhysicalVisit />
        </MemoryRouter>
      </TestProvider>,
    );

    // Title
    expect(screen.getByText('cancelModal.title')).toBeInTheDocument();

    // Description label
    expect(screen.getByText('cancelModal.notes.label')).toBeInTheDocument();

    // Textarea (description)
    const textarea = screen.getByPlaceholderText(
      'cancelModal.notes.placeholder',
    );
    expect(textarea).toBeInTheDocument();

    // Attach documents button
    expect(screen.getByText('Attach Documents')).toBeInTheDocument();

    // Back button
    expect(screen.getByText('cancelModal.button.back')).toBeInTheDocument();

    // Confirm button
    expect(screen.getByText('cancelModal.button.confirm')).toBeInTheDocument();
  });

  // it('calls modals.close when clicking the close icon', () => {
  //   const { modals } = require('@mantine/modals');

  //   render(
  //     <TestProvider>
  //       <MemoryRouter>
  //         <CancelPhysicalVisit />
  //       </MemoryRouter>
  //     </TestProvider>,
  //   );
  //   const closeButton = screen.getByRole('button', { name: /close modal/i });

  //   fireEvent.click(closeButton);
  //   expect(modals.close).toHaveBeenCalledWith('cancel-visit');
  // });

  // it('calls modals.close when clicking the back button', () => {
  //   const { modals } = require('@mantine/modals');

  //   render(
  //     <TestProvider>
  //       <MemoryRouter>
  //         <CancelPhysicalVisit />
  //       </MemoryRouter>
  //     </TestProvider>,
  //   );
  //   const backButton = screen.getByText('cancelModal.button.back');

  //   fireEvent.click(backButton);
  //   expect(modals.close).toHaveBeenCalledWith('cancel-visit');
  // });
});
