import { MantineProvider } from '@mantine/core';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

let LoginOtpVerification: React.FC;

const mockNavigate = vi.fn();
const mockSetFooterRightContent = vi.fn();
const mockSetLogin = vi.fn();
const mockVerifyMutate = vi.fn();
const mockResendMutate = vi.fn();
const mockHandleResendOTP = vi.fn();
const mockSetSearchParams = vi.fn();

// Static mocks
vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>(
      'react-router-dom',
    );
  const searchParams = new URLSearchParams();
  searchParams.set('token', 'test-token');
  searchParams.set('email', 'test@example.com');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useSearchParams: () => [searchParams, mockSetSearchParams],
    Link: ({
      children,
      ...props
    }: React.PropsWithChildren<
      React.AnchorHTMLAttributes<HTMLAnchorElement>
    >) => <a {...props}>{children}</a>,
  };
});

vi.mock('@hooks/usePreAuthLayout', () => ({
  default: () => ({
    setFooterRightContent: mockSetFooterRightContent,
  }),
}));

vi.mock('@hooks/useGlobalState', () => ({
  default: () => ({
    setLogin: mockSetLogin,
  }),
}));

vi.mock('@hooks/useFetch', () => ({
  __esModule: true,
  default: vi.fn((url: string) => {
    if (url === '/otp/verify') {
      return {
        mutate: mockVerifyMutate,
        isLoading: false,
      };
    }
    if (url === '/otp/resend') {
      return {
        mutate: mockResendMutate,
        isLoading: false,
      };
    }
    return {
      mutate: vi.fn(),
      isLoading: false,
    };
  }),
}));

// vi.mock('@hooks/useOtpTimer', () => ({
//   __esModule: true,
//   default: () => ({
//     timeLeft: 30,
//     isResendEnabled: false,
//     handleResendOTP: mockHandleResendOTP,
//     fetchEnabled: false,
//   }),
// }));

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

// Standard renderer
const renderComponent = () => {
  return render(
    <MantineProvider>
      <MemoryRouter>
        <LoginOtpVerification />
      </MemoryRouter>
    </MantineProvider>,
  );
};

// // Dynamic renderer with resend enabled
// const renderWithResendEnabled = async () => {
//   vi.doMock('@hooks/useOtpTimer', () => ({
//     __esModule: true,
//     default: () => ({
//       timeLeft: 0,
//       isResendEnabled: true,
//       handleResendOTP: mockHandleResendOTP,
//       fetchEnabled: false,
//     }),
//   }));

//   const imported = await import('@pages/register/loginOtpVerification');
//   LoginOtpVerification = imported.default;

//   return render(
//     <MantineProvider>
//       <MemoryRouter>
//         <LoginOtpVerification />
//       </MemoryRouter>
//     </MantineProvider>,
//   );
// };

describe('LoginOtpVerification', () => {
  beforeEach(async () => {
    vi.resetModules(); // reset mocks for each test
    const imported = await import('@pages/register/loginOtpVerification');
    LoginOtpVerification = imported.default;

    mockNavigate.mockClear();
    mockSetFooterRightContent.mockClear();
    mockSetLogin.mockClear();
    mockVerifyMutate.mockClear();
    mockResendMutate.mockClear();
    mockHandleResendOTP.mockClear();
    mockSetSearchParams.mockClear();
  });

  test('renders text elements and disables verify button initially', () => {
    renderComponent();

    expect(screen.getByText(/otpEmail.title/i)).toBeInTheDocument();
    expect(screen.getByText(/otpEmail.description/i)).toBeInTheDocument();
    expect(screen.getByText(/otpEmail.subText/i)).toBeInTheDocument();
    expect(screen.getByText(/otpEmail.btnText/i)).toBeInTheDocument();
    expect(screen.getByText(/otpEmail.additionalInfo/i)).toBeInTheDocument();
    expect(screen.getByText(/otpEmail.dividerMessage/i)).toBeInTheDocument();

    const button = screen.getByRole('button', { name: /otpEmail.btnText/i });
    expect(button).toBeDisabled();
  });

  test('enables verify button and calls verifyOtp.mutate with OTP and token', async () => {
    renderComponent();

    const inputs = screen.getAllByPlaceholderText('-');
    expect(inputs).toHaveLength(6);

    inputs.forEach((input, idx) => {
      fireEvent.change(input, { target: { value: (idx + 1).toString() } });
    });

    const button = screen.getByRole('button', { name: /otpEmail.btnText/i });
    await waitFor(() => expect(button).toBeEnabled());

    fireEvent.click(button);

    expect(mockVerifyMutate).toHaveBeenCalledWith({
      otp: '123456',
      token: 'test-token',
    });
  });

  // test('resend OTP button calls resendOtp.mutate and handleResendOTP', async () => {
  //   await renderWithResendEnabled();

  //   const resendButton = screen.getByRole('button', {
  //     name: /otpEmail.resendBtn/i,
  //   });

  //   fireEvent.click(resendButton);

  //   expect(mockResendMutate).toHaveBeenCalledWith({ token: 'test-token' });
  //   expect(mockHandleResendOTP).toHaveBeenCalled();
  // });

  //   test('footer content is set on mount and cleared on unmount', () => {
  //     const { unmount } = renderComponent();

  //     expect(mockSetFooterRightContent).toHaveBeenCalledTimes(1);
  //     expect(mockSetFooterRightContent).toHaveBeenCalledWith(expect.anything());

  //     unmount();

  //     expect(mockSetFooterRightContent).toHaveBeenCalledWith('');
  //   });
});
