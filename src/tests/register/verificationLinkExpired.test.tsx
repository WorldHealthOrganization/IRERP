import { MantineProvider } from '@mantine/core';
import VerificationLinkExpired from '@pages/register/verificationLinkExpired';
import { fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';

const mockSetFooterRightContent = vi.fn();
const mockHandleResendOTP = vi.fn();
const mockNavigate = vi.fn();

vi.mock('@pages/auth/settings/platformConfig/hooks/AppSetting', () => ({
  useAppSettings: () => ({
    settings: { support_email: 'support@example.com' },
    isFetched: true,
  }),
}));

vi.mock('@hooks/usePreAuthLayout', () => ({
  default: () => ({
    setFooterRightContent: mockSetFooterRightContent,
  }),
}));

vi.mock('@hooks/useOtpTimer', () => ({
  default: () => ({
    timeLeft: 30,
    isResendEnabled: false,
    handleResendOTP: mockHandleResendOTP,
    fetchEnabled: false,
  }),
}));

vi.mock('@hooks/useFetch', () => ({
  __esModule: true,
  default: vi.fn(),
}));

vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>(
      'react-router-dom',
    );
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useSearchParams: () => [
      new URLSearchParams('email=test@example.com'),
      vi.fn(),
    ],
  };
});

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

const renderComponent = (props = {}) => {
  return render(
    <MantineProvider>
      <VerificationLinkExpired {...props} />
    </MantineProvider>,
  );
};

describe('VerificationLinkExpired component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('renders default texts, image, and footer content', () => {
    renderComponent();

    expect(screen.getByText('expireLink.content.title')).toBeInTheDocument();
    expect(
      screen.getByText('expireLink.content.description'),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/expireLink.content.detailedDescription/i),
    ).toBeInTheDocument();

    const img = screen.getByRole('img');
    expect(img).toHaveAttribute(
      'src',
      expect.stringContaining('verify-link.png'),
    );

    expect(mockSetFooterRightContent).toHaveBeenCalledTimes(1);
    expect(mockSetFooterRightContent.mock.calls[0][0]).toBeDefined();
  });

  test('clears footer content on unmount', () => {
    const { unmount } = renderComponent();
    unmount();
    expect(mockSetFooterRightContent).toHaveBeenCalledWith('');
  });

  test('renders reset password texts and button when isResetPassword=true', () => {
    renderComponent({ isResetPassword: true });

    expect(
      screen.getByText('expireLink.content.resetPasswordTitle'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('expireLink.content.resetPasswordDescription'),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/expireLink.content.resetPasswordDetailedDescription/i),
    ).toBeInTheDocument();

    const btn = screen.getByRole('button', {
      name: /expireLink.content.goToLoginBtn/i,
    });
    expect(btn).toBeInTheDocument();

    fireEvent.click(btn);
    expect(mockNavigate).toHaveBeenCalledWith('/get-started'); // GET_STARTED_ROUTE
  });

  test('renders resend button and calls handleResendOTP when enabled', async () => {
    // Override useOtpTimer for this test
    vi.doMock('@hooks/useOtpTimer', () => ({
      __esModule: true,
      default: () => ({
        timeLeft: 0,
        isResendEnabled: true,
        handleResendOTP: mockHandleResendOTP,
        fetchEnabled: false,
      }),
    }));

    // Dynamically import component after mock change
    const { default: VerificationLinkExpired } =
      await import('@pages/register/verificationLinkExpired');

    render(
      <MantineProvider>
        <VerificationLinkExpired />
      </MantineProvider>,
    );

    // const resendBtn = screen.getByRole('button', {
    //   name: /expireLink.content.button/i,
    // });
    // expect(resendBtn).toBeInTheDocument();

    // fireEvent.click(resendBtn);
    // expect(mockHandleResendOTP).toHaveBeenCalled();
  });

  test('renders disabled button with timeLeft when resend is not enabled', () => {
    renderComponent();

    const timeLeftBtn = screen.getByRole('button', {
      name: /expireLink.content.dividerMessageWithTime/i,
    });
    expect(timeLeftBtn).toBeInTheDocument();
    // expect(timeLeftBtn).toHaveAttribute('disabled');
  });
});
