import { MantineProvider } from '@mantine/core';
import EmailVerified from '@pages/register/emailVerified';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

// Mock react-router-dom's useNavigate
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

// Mock @pages/auth/settings/platformConfig/hooks/AppSetting
vi.mock('@pages/auth/settings/platformConfig/hooks/AppSetting', () => ({
  useAppSettings: () => ({
    settings: { support_email: 'support@example.com' },
    isFetched: true,
  }),
}));

// Mock @hooks/usePreAuthLayout
const mockSetFooterRightContent = vi.fn();
vi.mock('@hooks/usePreAuthLayout', () => ({
  default: () => ({
    setFooterRightContent: mockSetFooterRightContent,
  }),
}));

// Mock @components/Translation to just render the key for simplicity
vi.mock('@components/Translation', () => ({
  __esModule: true,
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

describe('EmailVerified', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
    mockSetFooterRightContent.mockClear();
  });

  const renderComponent = () =>
    render(
      <MantineProvider>
        <MemoryRouter>
          <EmailVerified />
        </MemoryRouter>
      </MantineProvider>,
    );

  test('renders the component with correct text and image', () => {
    renderComponent();

    expect(
      screen.getByText('emailValidation.content.title'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('emailValidation.content.text'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('emailValidation.content.description'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('emailValidation.content.button'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('emailValidation.content.dividerMessage'),
    ).toBeInTheDocument();

    const image = screen.getByRole('img');
    expect(image).toHaveAttribute(
      'src',
      expect.stringContaining('verify-email.png'),
    );
  });

  test('calls navigate with correct route on button click', () => {
    renderComponent();

    const button = screen.getByRole('button', {
      name: /emailValidation.content.button/i,
    });
    fireEvent.click(button);

    expect(mockNavigate).toHaveBeenCalledWith(
      '/complete-profile/personal-information',
    );
  });

  test('calls setFooterRightContent on mount and cleanup on unmount', () => {
    const { unmount } = renderComponent();

    expect(mockSetFooterRightContent).toHaveBeenCalledTimes(1);
    // We check that the first call received some JSX
    expect(mockSetFooterRightContent.mock.calls[0][0]).toBeDefined();

    unmount();
    expect(mockSetFooterRightContent).toHaveBeenCalledWith('');
  });
});
