import { AppShell } from '@mantine/core';
import Sidebar from '@pages/auth/ircRegister/Sidebar';
import { configureStore } from '@reduxjs/toolkit';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TestProvider } from '../component/TestProvider';

global.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

// ✅ Mock Translation component
vi.mock('@components/Translation', () => ({
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

// ✅ Mock child components
vi.mock('@pages/auth/ircRegister/FollowupItems', () => ({
  default: () => <div>FollowupItems</div>,
}));

vi.mock('@pages/auth/ircRegister/ReadinessScore', () => ({
  default: () => <div>ReadinessScore</div>,
}));

vi.mock('@pages/auth/ircRegister/components/renewItems', () => ({
  default: () => <div>RenewItems</div>,
}));

// ✅ Mock utils
vi.mock('@pages/auth/ircRegister/utils/utils', () => ({
  formSubmitter: vi.fn(() => Promise.resolve(true)),
  refetchIrcAndUpdateReduxStore: vi.fn(() => Promise.resolve()),
  ircFormRoutes: ['institutional-profile', 'irc-details', 'research-profile'],
  ircFormRouteAndFormMap: () => ({
    data: {},
  }),
}));

// ✅ Mock usePlatformSettings
vi.mock('@hooks/useAppSettings', () => ({
  usePlatformSettings: () => ({
    settings: { erc_name: 'IRC Nepal' },
  }),
}));

// ✅ Mock react-router-dom once globally
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<any>('react-router-dom');
  return {
    ...actual,
    useParams: vi.fn(() => ({
      step: 'irc-details',
      type: 'edit',
    })),
    useNavigate: vi.fn(() => vi.fn()),
    useSearchParams: vi.fn(() => [new URLSearchParams('id=test-id')]),
  };
});

// === Setup Store and Render Helper ===
const renderWithStore = () => {
  const store = configureStore({
    reducer: {
      irc: () => ({ myIrc: { id: 'irc-123' } }),
      ircForm: () => ({ someField: 'value' }),
    },
  });

  return render(
    <TestProvider>
      <Provider store={store}>
        <AppShell>
          <Sidebar />
        </AppShell>
      </Provider>
    </TestProvider>,
  );
};

describe('IRCSidebar', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders all 5 step labels', () => {
    renderWithStore();

    expect(
      screen.getByText(
        'completeIrcRegisterProfile.steps.institutionalProfile.title',
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText('completeIrcRegister.steps.ircDetails.title'),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'completeIrcRegisterProfile.steps.researchProfile.title',
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'completeIrcRegisterProfile.steps.membershipProfile.title',
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'completeIrcRegisterProfile.steps.ircDocumentsProfile.title',
      ),
    ).toBeInTheDocument();
  });

  it('renders FollowupItems for edit type', () => {
    renderWithStore();

    expect(screen.getByText('FollowupItems')).toBeInTheDocument();
  });

  it('renders RenewItems for renew type', async () => {
    const router = await import('react-router-dom');
    (router.useParams as any).mockReturnValue({
      step: 'irc-details',
      type: 'renew',
    });

    renderWithStore();

    expect(screen.getByText('RenewItems')).toBeInTheDocument();
  });

  it('renders ReadinessScore and Applicant Details for default type', async () => {
    const router = await import('react-router-dom');
    (router.useParams as any).mockReturnValue({
      step: 'irc-details',
      type: 'create',
    });

    renderWithStore();

    expect(screen.getByText('ReadinessScore')).toBeInTheDocument();
    expect(screen.getByText('Applicant Details')).toBeInTheDocument();
    expect(
      screen.getByText('Automatically linked to your user account.'),
    ).toBeInTheDocument();
  });
});
