// __tests__/IRCProfileConsumer.test.tsx
import IRCProfileConsumer from '@pages/auth/ircRegister';
import { render, screen } from '@testing-library/react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';

import * as authLayoutHook from '@/layouts/auth/auth.layout';
import * as useFetchHook from '@hooks/useFetch';
import * as useFollowUpsHook from '@pages/auth/ircRegister/hooks/useFollowUps';
import useRenewals from '@pages/auth/ircReview/hooks/useRenewals';
import { TestProvider } from '../component/TestProvider';

// --- Mock hooks ---
vi.mock('react-redux', async () => {
  const actual = await vi.importActual<any>('react-redux');
  return {
    ...actual,
    useDispatch: vi.fn(),
    useSelector: vi.fn(),
  };
});

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<any>('react-router-dom');
  return {
    ...actual,
    useParams: vi.fn(),
  };
});

vi.mock('@hooks/useFetch', () => ({
  __esModule: true,
  default: vi.fn(),
}));

vi.mock('@pages/auth/ircReview/hooks/useRenewals', () => ({
  __esModule: true,
  default: vi.fn(),
}));

vi.mock('@pages/auth/ircRegister/hooks/useFollowUps', () => ({
  __esModule: true,
  useFollowUps: vi.fn(),
}));

// --- Mock components as default exports ---
vi.mock('@pages/auth/ircRegister/IRCFormHeader', () => ({
  default: () => <div>IRCFormHeader</div>,
}));

vi.mock('@pages/auth/ircRegister/Sidebar', () => ({
  default: () => <div>IRCSidebar</div>,
}));

vi.mock('@pages/auth/ircRegister/components/IrcForm', () => ({
  default: () => <div>IRCForm</div>,
}));

describe('IRCProfileConsumer Component', () => {
  const mockDispatch = vi.fn();

  beforeEach(() => {
    // Mock react-router useParams
    (useParams as any).mockReturnValue({ type: 'edit', step: 'irc-details' });

    // Mock redux hooks
    (useDispatch as any).mockReturnValue(mockDispatch);
    (useSelector as any).mockImplementation((selectorFn: any) =>
      selectorFn({
        irc: {
          myIrc: {
            id: 'irc123',
            research_info: [{ id: 'res1' }],
            supporting_document: { id: 'doc1' },
            institution: { id: 'inst1' },
          },
          loading: false,
        },
        ircForm: {
          isLoading: false,
        },
        renewal: {
          loading: false,
          currentRenewal: {},
        },
      }),
    );

    // Mock useAuthLayout hook
    (
      vi.spyOn(authLayoutHook, 'useAuthLayout') as unknown as Mock
    ).mockImplementation((cb) => cb({}));

    // Mock useFetch hook
    (useFetchHook.default as any).mockReturnValue({
      data: { data: { id: 'inst1', name: 'Mock Institution' } },
      isLoading: false,
    });

    // Mock custom hooks
    (useRenewals as any).mockImplementation(() => {});
    (useFollowUpsHook.useFollowUps as any).mockImplementation(() => {});
  });

  it('renders IRCProfileConsumer correctly', () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <IRCProfileConsumer />
        </MemoryRouter>
      </TestProvider>,
    );
    expect(screen.getByText('IRCFormHeader')).toBeInTheDocument();
    expect(screen.getByText('IRCSidebar')).toBeInTheDocument();
    expect(screen.getByText('IRCForm')).toBeInTheDocument();
  });
});
