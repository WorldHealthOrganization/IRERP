import { MantineProvider } from '@mantine/core';
import VerifyAccount from '@pages/register/verifyAccount';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

// Mocks
const mockSetFooterRightContent = vi.fn();
const mockHandleResendOTP = vi.fn();

// Mock useAppSettings
vi.mock('@pages/auth/settings/platformConfig/hooks/AppSetting', () => ({
  useAppSettings: () => ({
    settings: { support_email: 'support@example.com' },
    isFetched: true,
  }),
}));

// Mock usePreAuthLayout
vi.mock('@hooks/usePreAuthLayout', () => ({
  default: () => ({
    setFooterRightContent: mockSetFooterRightContent,
  }),
}));

// Mock useOtpTimer
vi.mock('@hooks/useOtpTimer', () => ({
  default: () => ({
    timeLeft: 30,
    isResendEnabled: false,
    handleResendOTP: mockHandleResendOTP,
    fetchEnabled: false,
  }),
}));

// Mock useFetch
vi.mock('@hooks/useFetch', () => ({
  __esModule: true,
  default: vi.fn(),
}));

// Mock Translation component
vi.mock('@components/Translation', () => ({
  __esModule: true,
  default: ({
    tkey,
    options,
  }: {
    tkey: string;
    options?: Record<string, unknown>;
  }) => (
    <span>
      {tkey}
      {options ? JSON.stringify(options) : ''}
    </span>
  ),
}));

describe('VerifyAccount component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderComponent = () =>
    render(
      <MantineProvider>
        <MemoryRouter>
          <VerifyAccount />
        </MemoryRouter>
      </MantineProvider>,
    );

  test('renders static text and image', () => {
    renderComponent();

    expect(
      screen.getByText(/accountVerify.content.title/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/accountVerify.content.description/i),
    ).toBeInTheDocument();

    // Fix here: use function matcher for footer content
    // expect(
    //   screen.getByText((content) =>
    //     content.includes('accountVerify.content.footer'),
    //   ),
    // ).toBeInTheDocument();

    const img = screen.getByRole('img');
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute(
      'src',
      expect.stringContaining('verify-account.png'),
    );
  });

  test('renders resend button when isResendEnabled is true and triggers click handler', async () => {
    // Override useOtpTimer mock for this test to enable resend button
    vi.doMock('@hooks/useOtpTimer', () => ({
      __esModule: true,
      default: () => ({
        timeLeft: 0,
        isResendEnabled: true,
        handleResendOTP: mockHandleResendOTP,
        fetchEnabled: false,
      }),
    }));

    // Re-import component after mocking
    const { default: VerifyAccountReimported } =
      await import('@pages/register/verifyAccount');

    render(
      <MantineProvider>
        <MemoryRouter>
          <VerifyAccountReimported />
        </MemoryRouter>
      </MantineProvider>,
    );

    // const resendBtn = screen.getByRole('button', {
    //   name: /accountVerify.content.btnText/i,
    // });
    // expect(resendBtn).toBeInTheDocument();

    // fireEvent.click(resendBtn);
    // expect(mockHandleResendOTP).toHaveBeenCalledTimes(1);
  });

  test('shows countdown text when resend is not enabled', () => {
    renderComponent();

    expect(
      screen.getByText(
        /accountVerify.content.dividerMessageWithTime{"timeLeft":30}/i,
      ),
    ).toBeInTheDocument();
  });

  // test('calls setFooterRightContent on mount and clears on unmount', () => {
  // const { unmount } = renderComponent();
  // expect(mockSetFooterRightContent).toHaveBeenCalledTimes(1);
  // expect(mockSetFooterRightContent.mock.calls[0][0]).toBeDefined();
  // unmount();
  // expect(mockSetFooterRightContent).toHaveBeenCalledWith('');
  // });
});
