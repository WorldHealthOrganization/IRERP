import { TestProvider } from '@/tests/component/TestProvider';
import * as useFetchHook from '@hooks/useFetch';
import RejectedStatus from '@pages/auth/ircReview/ircSummary/components/reviewStatus/components/rejectedStatus';
import { UseQueryResult } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import dayjs from 'dayjs';
import { useParams } from 'react-router-dom';
import { beforeEach, describe, it, vi, type Mock } from 'vitest';

vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>(
      'react-router-dom',
    );
  return {
    ...actual,
    useParams: vi.fn(),
  };
});

describe('<RejectedStatus />', () => {
  const mockUseFetch = vi.spyOn(useFetchHook, 'default') as unknown as Mock;

  beforeEach(() => {
    vi.clearAllMocks();
    (useParams as Mock).mockReturnValue({ id: '123' });
  });

  const renderComponent = () =>
    render(
      <TestProvider>
        <RejectedStatus />
      </TestProvider>,
    );

  it('renders rejection message and image', () => {
    // Add this when mocking
    mockUseFetch.mockReturnValue({
      data: {
        data: {
          results: [],
        },
      },
      isLoading: false,
      isFetching: false,
      isError: false,
      isSuccess: true,
      refetch: vi.fn(),
      error: null,
      dataUpdatedAt: 0,
      errorUpdatedAt: 0,
      failureCount: 0,
      failureReason: null,
      isPaused: false,
      status: 'success',
    } as unknown as UseQueryResult<any, any>);

    renderComponent();

    expect(screen.getByText(/Submission Rejected/i)).toBeInTheDocument();
    expect(
      screen.getByText(
        /Your IRC submission was reviewed but did not meet the current registration criteria/i,
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole('img')).toBeInTheDocument();
  });

  it('renders rejection details if present', () => {
    mockUseFetch.mockReturnValue({
      data: {
        data: {
          results: [
            {
              rejected_by_name: 'John Doe',
              profile_image: null,
              created_at: '2024-05-01',
              remarks: 'Incomplete documents submitted.',
            },
          ],
        },
      },
      error: undefined,
      isError: false,
      isPending: false,
      isSuccess: false,
      status: 'error',
      failureCount: 0,
      failureReason: undefined,
      isPaused: false,
      refetch: vi.fn(),
      dataUpdatedAt: 0,
      errorUpdatedAt: 0,
    } as unknown as UseQueryResult<any, any>);

    renderComponent();

    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(
      screen.getByText(
        `Rejected on: ${dayjs('2024-05-01').format('YYYY/DD/MM')}`,
      ),
    ).toBeInTheDocument();
    expect(screen.getByText('Notes:')).toBeInTheDocument();
    expect(
      screen.getByText('Incomplete documents submitted.'),
    ).toBeInTheDocument();
  });

  it('renders avatar fallback initial if no profile image', () => {
    mockUseFetch.mockReturnValue({
      data: {
        data: {
          results: [
            {
              rejected_by_name: 'Alice',
              profile_image: null,
              created_at: '2024-06-01',
              remarks: 'Rejected due to missing form.',
            },
          ],
        },
      },
      error: undefined,
      isError: false,
      isPending: false,
      isSuccess: false,
      status: 'error',
      failureCount: 0,
      failureReason: undefined,
      isPaused: false,
      refetch: vi.fn(),
      dataUpdatedAt: 0,
      errorUpdatedAt: 0,
    } as unknown as UseQueryResult<any, any>);

    renderComponent();

    expect(screen.getByText('A')).toBeInTheDocument();
    expect(screen.getByText('Alice')).toBeInTheDocument();
  });
});
