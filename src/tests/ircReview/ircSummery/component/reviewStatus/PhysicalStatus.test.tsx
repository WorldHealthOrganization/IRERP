import { TestProvider } from '@/tests/component/TestProvider';
import theme from '@/theme';
import * as useAppSettingsHook from '@hooks/useAppSettings';
import * as useFetchHook from '@hooks/useFetch';
import { MantineProvider } from '@mantine/core';
import { modals } from '@mantine/modals';
import PhysicalVisitStatus from '@pages/auth/ircReview/ircSummary/components/reviewStatus/components/physicalVisitStatus';
import { fireEvent, render, screen } from '@testing-library/react';
import * as useRolePermissionHook from '@utils/rolePermissions';
import { beforeEach, describe, it, vi, type Mock } from 'vitest';

vi.mock('@mantine/modals', () => ({
  modals: {
    open: vi.fn(),
  },
}));

describe('Physical Visit page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const mockSettings = {
    erc_name: 'Test ERC',
  };

  const physicalVisitMockData = {
    data: {
      data: {
        results: [
          {
            scheduled_date: '2024-01-01',
            description: 'This is a visit description.',
          },
        ],
      },
    },
    isLoading: false,
    isError: false,
    error: null,
    isPending: false,
    isSuccess: true,
    refetch: vi.fn(),
    dataUpdatedAt: 0,
    errorUpdatedAt: 0,
    failureCount: 0,
    failureReason: null,
    isPaused: false,
    status: 'success',
  };

  const setup = (isSuperAdmin = true) => {
    (
      vi.spyOn(useAppSettingsHook, 'usePlatformSettings') as unknown as Mock
    ).mockReturnValue({
      settings: mockSettings,
      isLoading: false,
      isFetching: false,
      isSuccess: false,
      isError: false,
      error: false,
    });

    (
      vi.spyOn(useRolePermissionHook, 'useRolePermission') as unknown as Mock
    ).mockReturnValue({
      checkPermission: () => isSuperAdmin,
      role: '',
      isSuperAdmin: false,
    });

    (vi.spyOn(useFetchHook, 'default') as unknown as Mock).mockReturnValue(
      physicalVisitMockData,
    );

    render(
      <TestProvider>
        <MantineProvider theme={theme}>
          <PhysicalVisitStatus />
        </MantineProvider>
      </TestProvider>,
    );
  };

  it('renders scheduled image, title and date', () => {
    setup();
    expect(screen.getByText(/Physical Visit Scheduled/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Scheduled for: 2024\/01\/01/i),
    ).toBeInTheDocument();
  });

  it('renders visit description if present', () => {
    setup();
    expect(screen.getByText(/Notes:/i)).toBeInTheDocument();
    expect(
      screen.getByText(/This is a visit description./i),
    ).toBeInTheDocument();
  });

  it('renders super admin action buttons', () => {
    setup();
    expect(
      screen.getByRole('button', { name: /Cancel physical visit/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Mark as done/i }),
    ).toBeInTheDocument();
  });

  it('does not render buttons if not super admin', () => {
    setup(false);
    expect(
      screen.queryByRole('button', { name: /Cancel physical visit/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Mark as done/i }),
    ).not.toBeInTheDocument();
  });

  it('calls modal open for cancel visit', () => {
    setup();
    fireEvent.click(
      screen.getByRole('button', { name: /Cancel physical visit/i }),
    );
    expect(modals.open).toHaveBeenCalledWith(
      expect.objectContaining({ modalId: 'cancel-visit' }),
    );
  });

  it('calls modal open for mark as done', () => {
    setup();
    fireEvent.click(screen.getByRole('button', { name: /Mark as done/i }));
    expect(modals.open).toHaveBeenCalledWith(
      expect.objectContaining({ modalId: 'complete-visit' }),
    );
  });
});
