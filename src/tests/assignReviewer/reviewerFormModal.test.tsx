import ReviewerFormModal from '@/pages/auth/protocolReview/reviewPages/components/assignReviewer/modals/ReviewerFormModal';
import useProtocolReview from '@/queries/protocolQuery';
import { TestProvider } from '@/tests/component/TestProvider';
import useFetch from '@hooks/useFetch';
import { render } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { vi } from 'vitest';

vi.mock('@hooks/useFetch');
vi.mock('@/queries/protocolQuery');

const mutation = {
  mutate: vi.fn(),
  mutateAsync: vi.fn(),
  isPending: false,
  isSuccess: false,
  data: undefined,
};

const row = { id: 5, fullname: 'Rina Reviewer', email: 'rina@example.com' };

function renderModal(status: string, reportId?: number) {
  vi.mocked(useProtocolReview).mockReturnValue([
    { summary: { status } },
    { isLoading: false, isPending: false },
  ] as unknown as ReturnType<typeof useProtocolReview>);
  return render(
    <TestProvider>
      <MemoryRouter
        initialEntries={['/protocols/1/post-approval/progress-report']}
      >
        <Routes>
          <Route
            path="/protocols/:id/post-approval/:reportType"
            // @ts-expect-error partial reviewer row
            element={<ReviewerFormModal row={row} reportId={reportId} />}
          />
        </Routes>
      </MemoryRouter>
    </TestProvider>,
  );
}

// URLs of the submit (POST) requests the form sets up
const submitUrls = () =>
  vi
    .mocked(useFetch)
    .mock.calls.filter(([, method]) => method === 'post')
    .map(([url]) => url);

describe('ReviewerFormModal submit endpoint', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // @ts-expect-error partial mutation result
    vi.mocked(useFetch).mockReturnValue(mutation);
  });

  it('assigns a report reviewer while an amendment is under review', () => {
    renderModal('under_review', 9);
    expect(submitUrls()).toContain('/protocols/actionable-report-reviewers/');
    expect(submitUrls()).not.toContain('/protocols/reviewers/');
  });

  it('assigns a report reviewer on an approved protocol', () => {
    renderModal('approved', 9);
    expect(submitUrls()).toContain('/protocols/actionable-report-reviewers/');
  });

  it('assigns a protocol reviewer when no report is being reviewed', () => {
    renderModal('under_review');
    expect(submitUrls()).toContain('/protocols/reviewers/');
    expect(submitUrls()).not.toContain(
      '/protocols/actionable-report-reviewers/',
    );
  });
});
