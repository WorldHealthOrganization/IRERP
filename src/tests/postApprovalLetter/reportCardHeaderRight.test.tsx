import ReportCardHeaderRightComponent from '@/pages/auth/protocolReview/reviewPages/postApproval/layout/components/ReportCardHeaderRightComponent';
import { PostApprovalReport } from '@/pages/auth/protocolReview/reviewPages/postApproval/protocolPostApproval.interface';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { TestProvider } from '@/tests/component/TestProvider';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';

vi.mock('@pages/auth/protocolReview/hooks/useProtocolReviewUtils');
vi.mock(
  '@/pages/auth/protocolReview/reviewPages/postApproval/components/AssignReviewerButton',
  () => ({ default: () => <div>assign reviewer</div> }),
);

const report = (status: string) =>
  ({
    id: 2,
    status,
    decision_letter_path: '/media/protected/pdf/notification_letter_2.pdf',
  }) as unknown as PostApprovalReport;

function renderAs(
  role: { isPureSecretaryRole?: boolean; isSubmitterRole?: boolean },
  status: string,
) {
  // @ts-expect-error partial hook result
  vi.mocked(useProtocolReviewUtils).mockReturnValue({
    isPureSecretaryRole: false,
    isSubmitterRole: false,
    ...role,
  });
  render(
    <TestProvider>
      <ReportCardHeaderRightComponent
        report={report(status)}
        open={false}
        toggle={() => {}}
      />
    </TestProvider>,
  );
}

describe('Post-approval report notification letter', () => {
  it('lets the research team download the letter of a completed report', () => {
    renderAs({ isSubmitterRole: true }, 'completed');
    expect(screen.getByText('Notification Letter')).toBeInTheDocument();
  });

  it('does not offer the research team the complete action', () => {
    renderAs({ isSubmitterRole: true }, 'requested');
    expect(screen.queryByText('Complete this request')).toBeNull();
    expect(screen.queryByText('Notification Letter')).toBeNull();
  });

  it('still shows the letter to secretaries', () => {
    renderAs({ isPureSecretaryRole: true }, 'completed');
    expect(screen.getByText('Notification Letter')).toBeInTheDocument();
  });

  it('hides the letter from other roles such as reviewers', () => {
    renderAs({}, 'completed');
    expect(screen.queryByText('Notification Letter')).toBeNull();
  });
});
