import { TestProvider } from '@/tests/component/TestProvider';
import FollowUpMarkedItem from '@pages/auth/ircReview/ircSummary/components/followup/FollowUpMarkedItem';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';

// Mock dependencies
vi.mock('react-router-dom', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router-dom')>()),
  useParams: () => ({ id: 'irc-123' }),
}));

vi.mock('@hooks/useAppSettings', () => ({
  usePlatformSettings: () => ({
    settings: {
      erc_name: 'TestIRC',
    },
  }),
}));

vi.mock('@utils/rolePermissions', () => ({
  useRolePermission: () => ({
    checkPermission: (roles: string[]) => roles.includes('super_admin'),
    isSuperAdmin: true,
  }),
}));

vi.mock('./components/FollowUpAction', () => ({
  default: () => <div data-testid="followup-action" />,
}));

describe('FollowUpMarkedItem', () => {
  const followUps = [
    {
      status: 'pending',
      content: 'Please review the attached ethics form.',
      irc_feedback: 'Reviewed and accepted.',
      fields: [{ field_title: 'Ethics Form Review' }],
    },
    {
      status: 'resolved',
      content: 'Initial content',
      irc_feedback: 'Feedback has been addressed.',
      fields: [{ field_title: 'Data Collection Approval' }],
    },
  ];

  it('renders skeletons while loading', () => {
    render(
      <TestProvider>
        {/* @ts-expect-error ignore */}
        <FollowUpMarkedItem followUps={followUps} isFollowUpsLoading={true} />
      </TestProvider>,
    );

    // Skeletons (content hidden)
    expect(
      screen.getByText('Action Required by TestIRC Admin'),
    ).toBeInTheDocument();
    expect(screen.getAllByTestId('followup-action').length).toBe(2);
    expect(
      screen.getByText('Follow-Up Actions for TestIRC Admin'),
    ).toBeInTheDocument();
  });

  it('renders resolved content properly for super admin', () => {
    render(
      <TestProvider>
        {/* @ts-expect-error ignore */}
        <FollowUpMarkedItem followUps={followUps} isFollowUpsLoading={false} />
      </TestProvider>,
    );

    expect(screen.getByText('Ethics Form Review')).toBeInTheDocument();
    expect(
      screen.getByText('Please review the attached ethics form.'),
    ).toBeInTheDocument();
    expect(screen.getByText('Data Collection Approval')).toBeInTheDocument();
    expect(
      screen.getByText('Feedback has been addressed.'),
    ).toBeInTheDocument();
  });

  // it('does not show super admin section if not super admin', () => {
  //   // Override the mock to simulate admin role
  //   vi.doMock('@utils/rolePermissions', () => ({
  //     useRolePermission: () => ({
  //       checkPermission: (roles: string[]) => roles.includes('admin'),
  //       isSuperAdmin: false,
  //     }),
  //   }));

  //   const FollowUpMarkedItemAdmin =
  //     require('@pages/auth/ircReview/ircSummary/components/followup/FollowUpMarkedItem').default;
  //   render(
  //     <TestProvider>
  //       <FollowUpMarkedItemAdmin
  //         followUps={followUps}
  //         isFollowUpsLoading={false}
  //       />
  //     </TestProvider>,
  //   );

  //   expect(
  //     screen.queryByText(/Follow-Up Actions for/i),
  //   ).not.toBeInTheDocument();
  //   expect(
  //     screen.getByText('Action Required by TestIRC Admin'),
  //   ).toBeInTheDocument();
  // });
});
