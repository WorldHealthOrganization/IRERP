import { TestProvider } from '@/tests/component/TestProvider';
import theme from '@/theme';
import { MantineProvider } from '@mantine/core';
import RenewItems from '@pages/auth/ircRegister/components/renewItems';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

describe('RenewItems Component', () => {
  const setup = () =>
    render(
      <TestProvider>
        <MantineProvider theme={theme}>
          <MemoryRouter>
            <RenewItems />
          </MemoryRouter>
        </MantineProvider>
      </TestProvider>,
    );

  test('renders the component with title', () => {
    setup();

    expect(screen.getByText(/Items Required for Renewal/i)).toBeInTheDocument();
  });

  test('renders both required renewal items', () => {
    setup();

    expect(screen.getByText(/Commitment Letter/i)).toBeInTheDocument();
    expect(
      screen.getByText(
        /Upload updated letter signed by the head of institution./i,
      ),
    ).toBeInTheDocument();

    expect(screen.getByText(/Proof of Payment/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Upload receipt for IRC renewal fee./i),
    ).toBeInTheDocument();
  });

  test('renders ActionIcons linking to the correct route', () => {
    setup();

    const links = screen.getAllByRole('link');
    expect(links.length).toBe(2);
    links.forEach((link) => {
      expect(link).toHaveAttribute('href', '/irc/renew/supporting-documents');
    });
  });
});
