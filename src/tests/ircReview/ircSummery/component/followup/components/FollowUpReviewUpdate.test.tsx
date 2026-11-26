import { TestProvider } from '@/tests/component/TestProvider';
import FollowUpReviewUpdate from '@pages/auth/ircReview/ircSummary/components/followup/FollowUpReviewUpdate';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';

class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

global.ResizeObserver = ResizeObserver;

// Mock usePlatformSettings hook
vi.mock('@hooks/useAppSettings', () => ({
  usePlatformSettings: () => ({
    settings: {
      erc_name: 'TestIRC',
    },
  }),
}));

// Mock FollowUpAction and FollowUpOldNewValue components
vi.mock('./components/FollowUpAction', () => ({
  default: () => <div data-testid="followup-action" />,
}));
vi.mock('../followupOldNewValue', () => ({
  default: () => <div data-testid="followup-old-new" />,
}));

describe('FollowUpReviewUpdate', () => {
  const mockFollowUps = [
    {
      status: 'resolved',
      content: 'Super admin comment',
      irc_feedback: 'IRC admin feedback',
      fields: [{ field_title: 'Field Title 1' }],
    },
    {
      status: 'pending',
      content: 'Another comment',
      irc_feedback: '',
      fields: [{ field_title: 'Field Title 2' }],
    },
  ];

  it('renders heading and instructions correctly', () => {
    render(
      <TestProvider>
        <FollowUpReviewUpdate
          // @ts-expect-error ignore
          followUps={mockFollowUps}
          isFollowUpsLoading={false}
        />
      </TestProvider>,
    );

    expect(screen.getByText('Review Updates')).toBeInTheDocument();
    expect(
      screen.getByText(/The TestIRC has submitted updates for the flagged/i),
    ).toBeInTheDocument();
  });

  // it('renders follow-up items with content and feedback', () => {
  //   render(
  //     <TestProvider>
  //       <FollowUpReviewUpdate
  //         followUps={mockFollowUps}
  //         isFollowUpsLoading={false}
  //       />
  //     </TestProvider>,
  //   );

  //   expect(screen.getByText('Field Title 1')).toBeInTheDocument();
  //   expect(
  //     screen.getByText('[Super Admin] "Super admin comment"'),
  //   ).toBeInTheDocument();
  //   expect(
  //     screen.getByText('[IRC Admin] "IRC admin feedback"'),
  //   ).toBeInTheDocument();

  //   expect(screen.getByText('Field Title 2')).toBeInTheDocument();
  //   expect(
  //     screen.getByText('[Super Admin] "Another comment"'),
  //   ).toBeInTheDocument();

  //   // FollowUpAction and OldNewValue components should be rendered twice
  //   expect(screen.getAllByTestId('followup-action')).toHaveLength(2);
  //   expect(screen.getAllByTestId('followup-old-new')).toHaveLength(2);
  // });

  // it('renders skeletons when loading is true', () => {
  //   render(
  //     <TestProvider>
  //       <FollowUpReviewUpdate
  //         // @ts-expect-error ignore
  //         followUps={mockFollowUps}
  //         isFollowUpsLoading={true}
  //       />
  //     </TestProvider>,
  //   );

  //   // Mantine Skeleton is not hiding the children content, so we check for visible text
  //   expect(screen.getByText('Field Title 1')).toBeInTheDocument();
  //   expect(
  //     screen.getByText('[Super Admin] "Super admin comment"'),
  //   ).toBeInTheDocument();
  // });

  it('renders empty state without error when followUps is empty', () => {
    render(
      <TestProvider>
        <FollowUpReviewUpdate followUps={[]} isFollowUpsLoading={false} />
      </TestProvider>,
    );

    expect(screen.getByText('Review Updates')).toBeInTheDocument();
    expect(screen.queryByTestId('followup-action')).not.toBeInTheDocument();
  });
});
