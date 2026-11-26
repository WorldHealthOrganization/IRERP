// src/tests/components/RegisterButton.test.tsx
import RegisterButton from '@/layouts/auth/components/RegisterIrcButton';
import { IRC_GET_STARTED } from '@/route-names';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { TestProvider } from '../component/TestProvider';
import { IRC } from '@/interface/irc.interface';

// Mock useNavigate from react-router-dom
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>(
      'react-router-dom',
    );
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

// Mock usePlatformSettings hook
vi.mock('@hooks/useAppSettings', () => ({
  usePlatformSettings: () => ({ settings: { erc_name: 'ERC' } }),
}));

const mockOpenDraftConfirmationModal = vi.fn();
vi.mock('@/layouts/auth/components/DraftConfirmationModal', () => ({
  handleOpenDraftConfirmationModal: (...args: unknown[]) =>
    mockOpenDraftConfirmationModal(...args),
}));

describe('RegisterButton Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('renders Register IRC button with disabled appearance when hasValidInstitution is false', () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <RegisterButton draftIrc={undefined} hasValidInstitution={false} />
        </MemoryRouter>
      </TestProvider>,
    );

    const button = screen.getByTestId('register-irc-button');
    expect(button).toBeInTheDocument();

    // Check styling class that indicates it's "disabled"
    expect(button).toHaveClass('cursor-not-allowed');

    // You can also assert it's not actually disabled (Mantine HoverCard doesn't disable it)
    expect(button).not.toBeDisabled();
  });

  test('renders Manage ERC button when hasValidInstitution is true and draftIrc is NOT draft', () => {
    const draftIrc = {
      irc_status: 'active',
      is_draft: false,
    } as unknown as IRC;

    render(
      <TestProvider>
        <MemoryRouter>
          <RegisterButton draftIrc={draftIrc} hasValidInstitution={true} />
        </MemoryRouter>
      </TestProvider>,
    );

    expect(screen.getByText(/Manage ERC/i)).toBeInTheDocument();
    expect(screen.getByText(/active/i)).toBeInTheDocument();
  });

  test('renders Complete ERC Registration button when draftIrc is draft and is_new_irc true', () => {
    const draftIrc = {
      is_draft: true,
      is_new_irc: true,
    } as unknown as IRC;

    render(
      <TestProvider>
        <MemoryRouter>
          <RegisterButton draftIrc={draftIrc} hasValidInstitution={true} />
        </MemoryRouter>
      </TestProvider>,
    );

    expect(screen.getByRole('button')).toHaveTextContent(
      'Complete ERC Registration',
    );
  });

  test('clicking Complete ERC Registration button opens the draft confirmation modal', () => {
    const draftIrc = {
      id: '123',
      is_draft: true,
      is_new_irc: true,
    } as unknown as IRC;

    render(
      <TestProvider>
        <MemoryRouter>
          <RegisterButton draftIrc={draftIrc} hasValidInstitution={true} />
        </MemoryRouter>
      </TestProvider>,
    );

    fireEvent.click(screen.getByRole('button'));

    expect(mockOpenDraftConfirmationModal).toHaveBeenCalledWith({ draftIrc });
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  test('clicking Register ERC button navigates to IRC_GET_STARTED if no draftIrc', () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <RegisterButton draftIrc={undefined} hasValidInstitution={true} />
        </MemoryRouter>
      </TestProvider>,
    );

    fireEvent.click(screen.getByRole('button'));

    expect(mockNavigate).toHaveBeenCalledWith(IRC_GET_STARTED);
    expect(mockOpenDraftConfirmationModal).not.toHaveBeenCalled();
  });
});
