import { TestProvider } from '@/tests/component/TestProvider';
import { modals } from '@mantine/modals';
import {
  handleMembershipPageModalOpen,
  MembershipPageModal,
} from '@pages/auth/ircReview/ircMembership/components/membershipPageModal';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

// Mocks
vi.mock('@components/Translation', () => ({
  __esModule: true,
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>(
      'react-router-dom',
    );
  return {
    ...actual,
    useNavigate: () => mockNavigate, // ✅ override here
  };
});

vi.mock('@mantine/modals', () => ({
  modals: {
    open: vi.fn(),
    close: vi.fn(),
  },
}));

describe('<MembershipPageModal />', () => {
  const defaultProps = {
    title: 'resignMemberModal.title',
    subtitle: 'resignMemberModal.description',
    cancelBtnTitle: 'resignMemberModal.btn',
  };
  const renderMembershipPageModal = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <MembershipPageModal {...defaultProps} />
        </MemoryRouter>
        ,
      </TestProvider>,
    );
  };
  it('renders title, subtitle, and button correctly', () => {
    renderMembershipPageModal();

    expect(screen.getByText('resignMemberModal.title')).toBeInTheDocument();
    expect(
      screen.getByText('resignMemberModal.description'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /resignMemberModal.btn/i }),
    ).toBeInTheDocument();
  });

  it('closes modal when close icon is clicked', () => {
    renderMembershipPageModal();

    const buttons = screen.getAllByRole('button');
    const closeIconButton = buttons[0]; // or buttons.find(...) if you want safer
    fireEvent.click(closeIconButton);

    expect(modals.close).toHaveBeenCalledWith('membershipModal');
  });

  it('navigates and closes modal on button click', () => {
    renderMembershipPageModal();

    const button = screen.getByRole('button', {
      name: /resignMemberModal.btn/i,
    });

    fireEvent.click(button);

    expect(mockNavigate).toHaveBeenCalledWith('/irc/update/irc-membership');
    expect(modals.close).toHaveBeenCalledWith('membershipModal');
  });
});

describe('handleMembershipPageModalOpen()', () => {
  vi.mock('@hooks/useTranslation', () => ({
    __esModule: true,
    default: () => ({ t: (key: string) => key }),
  }));

  it('opens modal with correct props', () => {
    handleMembershipPageModalOpen();

    expect(modals.open).toHaveBeenCalledWith(
      expect.objectContaining({
        centered: true,
        modalId: 'membershipModal',
        withCloseButton: false,
        children: expect.any(Object),
      }),
    );
  });
});
