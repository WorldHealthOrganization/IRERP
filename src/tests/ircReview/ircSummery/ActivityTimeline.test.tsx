import { TestProvider } from '@/tests/component/TestProvider';
import useFetch from '@hooks/useFetch';
import ActivityTimeline from '@pages/auth/ircReview/ircSummary/components/activityTimeline';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, useParams } from 'react-router-dom';
import { vi, type Mock } from 'vitest';

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});
vi.mock('react-router-dom', async () => ({
  ...(await vi.importActual<typeof import('react-router-dom')>(
    'react-router-dom',
  )),
  useParams: vi.fn(),
  useNavigate: () => vi.fn(),
}));

vi.mock('@hooks/useAppSettings', () => ({
  usePlatformSettings: () => ({
    settings: {
      erc_name: 'ERC Test',
    },
  }),
}));

vi.mock('@hooks/useFetch', () => ({
  __esModule: true,
  default: vi.fn(),
}));

vi.mock('@components/ProtectedImage', () => ({
  default: ({ name }: { name: string }) => (
    <div data-testid="avatar">{name}</div>
  ),
}));

vi.mock('@mantine/modals', () => ({
  modals: {
    open: vi.fn(),
  },
}));

describe('ActivityTimeline', () => {
  const mockSystemValidationIssues = {
    data: {
      results: [{ id: 1 }],
    },
  };

  const mockActivities = {
    data: {
      results: [
        {
          id: 1,
          created_at: '2023-01-01',
          profile_id: 123,
          first_name: 'John',
          last_name: 'Doe',
          profile_image: '',
          summary: 'Reviewed document',
          additional_info: 'Details about the review...',
          action: { label: 'See More' },
        },
      ],
    },
  };

  beforeEach(() => {
    (useParams as unknown as Mock).mockReturnValue({ id: '123' });
    (useFetch as unknown as Mock).mockImplementation((url) => {
      if (url === `/irc/123/system-validation/`) {
        return { isLoading: false, data: mockSystemValidationIssues };
      }
      if (url.includes('/irc/activity-timelines/')) {
        return { isLoading: false, data: mockActivities };
      }
      return { isLoading: true };
    });
  });

  describe('render system validation issue section when presednt', () => {
    const renderActivityTimeline = () => {
      render(
        <TestProvider>
          <MemoryRouter>
            <ActivityTimeline />
          </MemoryRouter>
        </TestProvider>,
      );
    };
    test('renders system validation issue section when present', () => {
      renderActivityTimeline();
      expect(
        screen.getByText(/activityTimeline.card.title/i),
      ).toBeInTheDocument();
    });
    test('render activity timeline subtitle', async () => {
      renderActivityTimeline();
      expect(
        screen.getByText(/activityTimeline.card.subTitle/i),
      ).toBeInTheDocument();
    });
    test('render activity timeline description', async () => {
      renderActivityTimeline();
      expect(
        screen.getByText(/activityTimeline.card.description/i),
      ).toBeInTheDocument();
    });
  });
});
