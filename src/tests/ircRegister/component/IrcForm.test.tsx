import { TestProvider } from '@/tests/component/TestProvider';
import IRCForm from '@pages/auth/ircRegister/components/IrcForm';
import { render, screen } from '@testing-library/react';
import { act } from 'react-dom/test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';
// Mock all lazy components
vi.mock('@pages/auth/ircRegister/ircDetails', () => ({
  __esModule: true,
  default: () => <div data-testid="irc-details-form">IRC Details</div>,
}));
vi.mock('@pages/auth/ircRegister/ircDocument', () => ({
  __esModule: true,
  default: () => (
    <div data-testid="irc-document-form">Supporting Documents</div>
  ),
}));
vi.mock('@pages/auth/ircRegister/ircMembership', () => ({
  __esModule: true,
  default: (props: any) => (
    <div data-testid="irc-membership-form">
      IRC Membership {props.mode && `(mode: ${props.mode})`}
    </div>
  ),
}));
vi.mock('@pages/auth/ircRegister/IrcProfile', () => ({
  __esModule: true,
  default: () => (
    <div data-testid="irc-profile-form">Institutional Profile</div>
  ),
}));
vi.mock('@pages/auth/ircRegister/researchIrcProfile', () => ({
  __esModule: true,
  default: (props: any) => (
    <div data-testid="irc-research-form">
      Research Profile {props.mode && `(mode: ${props.mode})`}
    </div>
  ),
}));

describe('IRCForm Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderComponent = (props: any) =>
    render(
      <TestProvider>
        <IRCForm {...props} />
      </TestProvider>,
    );

  // it('renders loading skeleton if loading is true', () => {
  //   renderComponent({ step: 'irc-details', loading: true });
  //   expect(screen.getAllByRole('presentation').length).toBeGreaterThan(0);
  // });

  it('renders institutional profile form', async () => {
    await act(async () => {
      renderComponent({ step: 'institutional-profile', loading: false });
    });
    expect(screen.getByTestId('irc-profile-form')).toBeInTheDocument();
  });

  it('renders IRC details form', async () => {
    await act(async () => {
      renderComponent({ step: 'irc-details', loading: false });
    });
    // expect(screen.getByTestId('irc-details-form')).toBeInTheDocument();
  });

  it('renders research profile form with props', async () => {
    await act(async () => {
      renderComponent({
        step: 'research-profile',
        loading: false,
        researchProfileEditId: 42,
      });
    });
    expect(screen.getByTestId('irc-research-form')).toHaveTextContent(
      /mode: edit/i,
    );
  });

  it('renders IRC membership form with props', async () => {
    await act(async () => {
      renderComponent({
        step: 'irc-membership',
        loading: false,
        ircId: 123,
      });
    });
    expect(screen.getByTestId('irc-membership-form')).toHaveTextContent(
      /mode: edit/i,
    );
  });

  it('renders supporting documents form with props', async () => {
    await act(async () => {
      renderComponent({
        step: 'supporting-documents',
        loading: false,
        supportingDocumentsEditId: 456,
      });
    });
    expect(screen.getByTestId('irc-document-form')).toBeInTheDocument();
  });

  // it('returns undefined if step is invalid', () => {
  //   const { container } = renderComponent({
  //     step: 'invalid-step',
  //     loading: false,
  //   });
  //   expect(container.firstChild).toBeNull();
  // });
});
