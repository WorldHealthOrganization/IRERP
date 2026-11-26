import { TestProvider } from '@/tests/component/TestProvider';
import deactivateIrcModal from '@pages/auth/ircReview/components/ManageDeactivateIrc';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

// Mock necessary hooks and modules
vi.mock('@hooks/useAppSettings', () => ({
  usePlatformSettings: () => ({
    settings: { erc_name: 'Test IRC' },
  }),
}));

vi.mock('@mantine/modals', () => ({
  modals: {
    close: vi.fn(),
  },
}));

describe('DeactivateIrc Modal', () => {
  const renderDeactivateIrcModal = () => {
    render(
      <TestProvider>
        <MemoryRouter>{deactivateIrcModal('123').children}</MemoryRouter>
      </TestProvider>,
    );
  };

  // test('renders modal title with IRC name', async () => {
  //   renderDeactivateIrcModal();
  //   expect(await screen.findByText(/Deactivate Test IRC/i)).toBeInTheDocument();
  // });

  test('renders modal subtitle', async () => {
    renderDeactivateIrcModal();
    expect(
      await screen.findByText(/deactivateIrcModal.subtitle/i),
    ).toBeInTheDocument();
  });

  test('renders confirmation text', async () => {
    renderDeactivateIrcModal();
    expect(
      await screen.findByText(/deactivateIrcModal.confirmationText/i),
    ).toBeInTheDocument();
  });

  test('renders note textarea', async () => {
    renderDeactivateIrcModal();
    expect(
      await screen.findByLabelText(/deactivateIrcModal.note/i),
    ).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText(/Write your notes.../i),
    ).toBeInTheDocument();
  });

  test('renders deactivation date picker', async () => {
    renderDeactivateIrcModal();
    expect(
      await screen.findByLabelText(/Deactivation Date/i),
    ).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/MM\/DD\/YYYY/i)).toBeInTheDocument();
  });

  // test('renders deactivate button', async () => {
  //   renderDeactivateIrcModal();
  //   const button = await screen.findByText(/deactivateIrcModal.deactivateBtn/i);
  //   expect(button).toBeInTheDocument();
  //   expect(button).toHaveStyle(`color: ${theme.colors?.red?.[7]}`);
  // });

  test('renders cancel button', async () => {
    renderDeactivateIrcModal();
    const button = await screen.findByText(/deactivateIrcModal.cancelBtn/i);
    expect(button).toBeInTheDocument();
  });

  // test('renders close button', async () => {
  //   renderDeactivateIrcModal();
  //   const closeButton = await screen.findByRole('button', { name: /close/i });
  //   expect(closeButton).toBeInTheDocument();
  // });
});
