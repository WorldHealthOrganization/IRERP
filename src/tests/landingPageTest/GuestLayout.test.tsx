import GuestLayout from '@/layouts/guest/guest.layout';
import { Text } from '@mantine/core';
import CheckEmail from '@pages/checkEmail';
import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { TestProvider } from '../component/TestProvider';

vi.mock('@/configs/branding.config', () => ({
  BRANDING: {
    supportedBy: { name: 'Example Partner', logo: '/branding/partner.svg' },
    developedBy: { name: 'Example Developer', logo: '/branding/dev.svg' },
    contact: {},
  },
  RECAPTCHA_SITE_KEY: undefined,
}));

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

describe('GuestLayout Component', () => {
  const renderGuestLayout = () => {
    sessionStorage.setItem('IRERP_LOGIN_EMAIL', 'user@example.com');
    render(
      <TestProvider>
        <MemoryRouter initialEntries={['/']}>
          <Routes>
            {/* Home Route with GuestLayout */}
            <Route
              path="/"
              element={
                <GuestLayout>
                  <Text>Test Content</Text>
                </GuestLayout>
              }
            />
            {/* Destination Route after clicking the button */}
            <Route path="/get-started" element={<CheckEmail />} />
          </Routes>
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('renders Test Content', async () => {
    renderGuestLayout();
    expect(await screen.findByText('Test Content')).toBeInTheDocument();
  });

  // test('renders header About section', async () => {
  //   renderGuestLayout();
  //   expect(await screen.findByText('About')).toBeInTheDocument();
  // });

  test('renders header Ethics Committees registry link', async () => {
    renderGuestLayout();
    expect(await screen.findByText('Ethics Committees')).toBeInTheDocument();
  });

  test('renders header Login / Signup button', async () => {
    renderGuestLayout();
    expect(
      await screen.findByText('homepage.login_signup'),
    ).toBeInTheDocument();
  });

  test('redirect header to /get-started when clicked', async () => {
    renderGuestLayout();
    const loginbutton = await screen.findByText('homepage.login_signup');

    fireEvent.click(loginbutton);
    expect(await screen.findByText('login.content.title')).toBeInTheDocument();
  });

  test('render footer Terms and Privacy', async () => {
    renderGuestLayout();
    expect(
      await screen.findByText('footer.termsOfService'),
    ).toBeInTheDocument();
    expect(screen.getByText('footer.privacyPolicy')).toBeInTheDocument();
  });
  test('render footer Supported By', async () => {
    renderGuestLayout();
    expect(await screen.findByText('footer.supportedBy')).toBeInTheDocument();
    expect(screen.getByText('footer.developedBy')).toBeInTheDocument();
  });
});
