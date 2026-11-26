import { MantineProvider } from '@mantine/core';
import PasswordReset from '@pages/register/passwordReset';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';

// Mock dependencies
const mockSetFooterRightContent = vi.fn();
const mockHandleResendOTP = vi.fn();

// Mock App Settings
vi.mock('@pages/auth/settings/platformConfig/hooks/AppSetting', () => ({
  useAppSettings: () => ({
    settings: { support_email: 'support@example.com' },
    isFetched: true,
  }),
}));

// Mock PreAuthLayout
vi.mock('@hooks/usePreAuthLayout', () => ({
  default: () => ({
    setFooterRightContent: mockSetFooterRightContent,
  }),
}));

// Default mock of useOtpTimer
vi.mock('@hooks/useOtpTimer', () => ({
  default: () => ({
    timeLeft: 30,
    isResendEnabled: false,
    handleResendOTP: mockHandleResendOTP,
  }),
}));

// Mock Translation
vi.mock('@components/Translation', () => ({
  __esModule: true,
  default: ({
    tkey,
    options,
  }: {
    tkey: string;
    options?: Record<string, unknown>;
  }) => <span>{tkey + (options ? JSON.stringify(options) : '')}</span>,
}));

// Main test suite
describe('PasswordReset component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });
  const renderComponent = () => {
    // Use static import at the top of the file instead of require()
    return render(
      <MantineProvider>
        <PasswordReset />
      </MantineProvider>,
    );
  };

  test('renders title, image, and default texts', () => {
    renderComponent();

    expect(screen.getByText('passwordReset.title')).toBeInTheDocument();
    expect(
      screen.getByText('passwordReset.dividerMessageWithTime{"timeLeft":30}'),
    ).toBeInTheDocument();
    expect(screen.getByText('passwordReset.emailMassage')).toBeInTheDocument();

    const img = screen.getByRole('img');
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute(
      'src',
      expect.stringContaining('verify-account.png'),
    );
  });

  test('calls setFooterRightContent on mount and clears on unmount', () => {
    const { unmount } = renderComponent();

    expect(mockSetFooterRightContent).toHaveBeenCalledTimes(1);
    expect(mockSetFooterRightContent.mock.calls[0][0]).toBeDefined();

    unmount();
    expect(mockSetFooterRightContent).toHaveBeenCalledWith('');
  });

  // test('renders resend button and triggers handleResendOTP when enabled', async () => {
  //   // Override useOtpTimer for this test
  //   vi.doMock('@hooks/useOtpTimer', () => ({
  //     default: () => ({
  //       timeLeft: 0,
  //       isResendEnabled: true,
  //       handleResendOTP: mockHandleResendOTP,
  //     }),
  //   }));

  //   // Re-import component after override
  //   const PasswordResetReimported = (
  //     await import('@pages/register/passwordReset')
  //   ).default;

  //   render(
  //     <MantineProvider>
  //       <PasswordResetReimported />
  //     </MantineProvider>,
  //   );

  //   const resendButton = screen.getByText('passwordReset.btnText');
  //   expect(resendButton).toBeInTheDocument();

  //   fireEvent.click(resendButton);
  //   expect(mockHandleResendOTP).toHaveBeenCalledTimes(1);
  // });
});
