import { MantineProvider } from '@mantine/core';
import PasswordSuccess from '@pages/register/passwordSuccess';
import { fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';

// Mock functions
const mockSetFooterRightContent = vi.fn();
const mockSetLogout = vi.fn();
const mockNavigate = vi.fn();

// Mocks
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

vi.mock('@hooks/useGlobalState', () => ({
  default: () => ({
    setLogout: mockSetLogout,
  }),
}));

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

const renderComponent = () => {
  return render(
    <MantineProvider>
      <PasswordSuccess />
    </MantineProvider>,
  );
};

describe('PasswordSuccess component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('renders static texts and image', () => {
    renderComponent();

    expect(
      screen.getByText('passwordSuccess.content.title'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('passwordSuccess.content.text'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('passwordSuccess.content.button'),
    ).toBeInTheDocument();

    const img = screen.getByRole('img');
    expect(img).toHaveAttribute(
      'src',
      expect.stringContaining('password-reset-success.png'),
    );
  });

  test('calls setFooterRightContent on mount and clears on unmount', () => {
    const { unmount } = renderComponent();

    expect(mockSetFooterRightContent).toHaveBeenCalledTimes(1);
    expect(mockSetFooterRightContent.mock.calls[0][0]).toBeDefined();

    unmount();
    expect(mockSetFooterRightContent).toHaveBeenCalledWith('');
  });

  test('logout and navigate on button click', () => {
    renderComponent();

    const button = screen.getByRole('button', {
      name: /passwordSuccess.content.button/i,
    });

    fireEvent.click(button);

    expect(mockSetLogout).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith('/login'); // LOGIN_ROUTE
  });
});
