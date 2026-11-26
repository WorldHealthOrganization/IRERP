// src/tests/DeleteAnnouncementModal.test.tsx

import { TestProvider } from '@/tests/component/TestProvider';
import { modals } from '@mantine/modals';
import { DeleteAnnouncementModal } from '@pages/auth/announcement/components/deleteModal';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';

vi.mock('@components/Translation', () => ({
  __esModule: true,
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

vi.mock('@mantine/modals', async () => {
  const actual =
    await vi.importActual<typeof import('@mantine/modals')>('@mantine/modals');
  return {
    ...actual,
    modals: {
      close: vi.fn(),
    },
  };
});

describe('<DeleteAnnouncementModal />', () => {
  const setup = (onConfirm = vi.fn()) => {
    render(
      <TestProvider>
        <DeleteAnnouncementModal onConfirm={onConfirm} />
      </TestProvider>,
    );
    return { onConfirm };
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('renders all translated content', () => {
    setup();

    expect(
      screen.getByText('announcement.announcementDelete.title'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('announcement.announcementDelete.descritpion'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('announcement.announcementDelete.deleteBtn'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('announcement.announcementDelete.cancelBtn'),
    ).toBeInTheDocument();
  });

  test('calls onConfirm when delete button is clicked', async () => {
    const { onConfirm } = setup();

    await userEvent.click(
      screen.getByText('announcement.announcementDelete.deleteBtn'),
    );

    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  test('closes modal when cancel button is clicked', async () => {
    setup();

    await userEvent.click(
      screen.getByText('announcement.announcementDelete.cancelBtn'),
    );

    expect(modals.close).toHaveBeenCalledWith('deleteAnnouncementModal');
  });
});
