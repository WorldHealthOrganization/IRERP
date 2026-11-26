import NextActionCell from '@/components/ProtocolTable/components/NextActionCell';
import ProtocolSummaryCell from '@/components/ProtocolTable/components/ProtocolSummaryCell';
import ReviewProgressCell from '@/components/ProtocolTable/components/ReviewProgressCell';
import protocolTableColumns from '@/components/ProtocolTable/protocolTableColumns';
import {
  IProtocolNextAction,
  IProtocolReviewProgress,
} from '@/interface/protocol.interface';
import { ListProtocolTableHeader } from '@/pages/auth/protocols/components/protocolTableHeader';
import { TestProvider } from '@/tests/component/TestProvider';
import useFetch from '@hooks/useFetch';
import { fireEvent, render, renderHook, screen } from '@testing-library/react';
import { PropsWithChildren } from 'react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { vi, type Mock } from 'vitest';

vi.mock('@hooks/useFetch');
vi.mock('@/queries/provinceQuery', () => ({ useProvinceOptions: () => [] }));
// Super admin filters (not used here); their alias import does not resolve in vitest
vi.mock('@/pages/auth/protocols/components/protocolTableFilters', () => ({
  default: () => null,
}));
// Mantine selects are very slow in jsdom
vi.mock('@components/MultiSelectWithCheckbox', () => ({
  default: () => null,
}));

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

const nextAction = (overrides: Partial<IProtocolNextAction> = {}) => ({
  key: 'assign_reviewers',
  group: 'action' as const,
  label: 'Assign reviewers',
  hint: 'No reviewers assigned yet.',
  lead_name: 'Namita Ghimire',
  stage: 'initial_submission',
  is_my_action: true,
  ...overrides,
});

const renderUi = (ui: React.ReactNode) =>
  render(
    <TestProvider>
      <MemoryRouter>{ui}</MemoryRouter>
    </TestProvider>,
  );

describe('NextActionCell', () => {
  const tone = () =>
    screen.getByText('Assign reviewers').closest('[data-tone]');

  it("shows the viewer's action as a blue pill with the stage under it", () => {
    renderUi(<NextActionCell nextAction={nextAction()} />);
    expect(tone()).toHaveAttribute('data-tone', 'blue');
    expect(tone()).toHaveAttribute('data-mine', 'true');
    expect(screen.getByText('Initial Submission')).toBeInTheDocument();
  });

  it('uses orange when the action needs attention', () => {
    renderUi(
      <NextActionCell
        nextAction={nextAction({
          key: 'review_overdue',
          label: 'Assign reviewers',
        })}
      />,
    );
    expect(tone()).toHaveAttribute('data-tone', 'orange');
  });

  it("is grey with the lead's name when another secretary has to act", () => {
    renderUi(
      <NextActionCell nextAction={nextAction({ is_my_action: false })} />,
    );
    expect(tone()).toHaveAttribute('data-tone', 'gray');
    expect(screen.getByText('Lead: Namita Ghimire')).toBeInTheDocument();
  });

  it('shows a dash when there is nothing pending', () => {
    renderUi(<NextActionCell nextAction={null} />);
    expect(screen.getByText('-')).toBeInTheDocument();
  });
});

describe('ProtocolSummaryCell', () => {
  const protocol = {
    protocol_num: '5020261834',
    protocol_type: 'Observational',
    submission_type: 'New Submission',
  };

  it('shows the ID, submission type, title and protocol type', () => {
    const onOpen = vi.fn();
    renderUi(
      <ProtocolSummaryCell
        protocol={protocol}
        title="Barriers to Community CPR Training"
        onOpen={onOpen}
      />,
    );
    expect(
      screen.getByText('Barriers to Community CPR Training'),
    ).toBeInTheDocument();
    expect(screen.getByText('Observational')).toBeInTheDocument();
    expect(screen.getByText('New Submission')).toBeInTheDocument();
    fireEvent.click(screen.getByText('5020261834'));
    expect(onOpen).toHaveBeenCalled();
  });

  it('links the ID when given a link', () => {
    renderUi(
      <ProtocolSummaryCell
        protocol={{
          ...protocol,
          submission_type: 'Progress Report, SAE Report',
        }}
        link={{ to: '/auth/protocol/review/11/summary', testId: 'link' }}
      />,
    );
    expect(screen.getByTestId('link')).toHaveAttribute(
      'href',
      '/auth/protocol/review/11/summary',
    );
    // One small tag per submission type
    expect(screen.getByText('Progress Report')).toBeInTheDocument();
    expect(screen.getByText('SAE Report')).toBeInTheDocument();
  });
});

describe('ReviewProgressCell', () => {
  const person = (name: string, status: string, overrides = {}) => ({
    profile_id: name,
    name,
    image: null,
    status,
    assigned_date: '2026-09-01',
    deadline: '2026-09-20',
    submitted_date: null,
    decision: null,
    ...overrides,
  });
  const progress = {
    asst_secretary: person('Puspa Basnet', 'completed'),
    reviewers: [
      person('Sita Rai', 'submitted', {
        submitted_date: '2026-09-15',
        decision: 'Approved',
      }),
      person('Gita Shah', 'overdue'),
      person('Hari Lal', 'declined'),
    ],
    submitted: 1,
    total: 2,
  } as IProtocolReviewProgress;

  it('shows initials circles, submitted/total and a progress bar', () => {
    renderUi(<ReviewProgressCell progress={progress} />);
    const circles = screen.getAllByTestId('review-progress-avatar');
    expect(circles.map((c) => c.textContent)).toEqual(['PB', 'SR', 'GS', 'HL']);
    expect(circles.map((c) => c.getAttribute('data-status'))).toEqual([
      'completed',
      'submitted',
      'overdue',
      'declined',
    ]);
    expect(screen.getByTestId('review-progress')).toHaveTextContent('1/2');
    expect(
      screen.getByLabelText('1 of 2 reviews submitted'),
    ).toBeInTheDocument();
  });

  it('counts a review from before the resubmission as submitted (green)', () => {
    renderUi(
      <ReviewProgressCell
        progress={
          {
            asst_secretary: null,
            reviewers: [person('Sita Rai', 'awaiting_reassign')],
            submitted: 1,
            total: 1,
          } as unknown as IProtocolReviewProgress
        }
      />,
    );
    const circle = screen.getByTestId('review-progress-avatar');
    expect(circle).toHaveAttribute(
      'aria-label',
      'Reviewer: Sita Rai, Review submitted (before resubmission)',
    );
    expect(
      screen.getByLabelText('1 of 1 reviews submitted'),
    ).toBeInTheDocument();
  });

  it.each([
    ['optional', 'Review optional'],
    ['reviewed', 'Reviewed'],
  ])(
    "shows the assistant secretary's %s status under review",
    (status, label) => {
      renderUi(
        <ReviewProgressCell
          progress={
            {
              asst_secretary: person('Puspa Basnet', status),
              reviewers: [person('Sita Rai', 'in_review')],
              submitted: 0,
              total: 1,
            } as IProtocolReviewProgress
          }
        />,
      );
      const [asst] = screen.getAllByTestId('review-progress-avatar');
      expect(asst).toHaveAttribute(
        'aria-label',
        `Assistant Secretary: Puspa Basnet, ${label}`,
      );
    },
  );

  it('does not crash on a status it does not know', () => {
    renderUi(
      <ReviewProgressCell
        progress={
          {
            asst_secretary: null,
            reviewers: [person('Sita Rai', 'something_new')],
            submitted: 1,
            total: 1,
          } as unknown as IProtocolReviewProgress
        }
      />,
    );
    expect(screen.getByTestId('review-progress-avatar')).toHaveAttribute(
      'aria-label',
      'Reviewer: Sita Rai, Unknown',
    );
    expect(
      screen.getByLabelText('1 of 1 reviews submitted'),
    ).toBeInTheDocument();
  });

  it("shows a reviewer's review details on hover", async () => {
    renderUi(<ReviewProgressCell progress={progress} />);
    fireEvent.mouseEnter(screen.getAllByTestId('review-progress-avatar')[1]);
    const card = await screen.findByTestId('review-progress-card');
    expect(card).toHaveTextContent('Sita Rai');
    expect(card).toHaveTextContent('Reviewer');
    expect(card).toHaveTextContent('Review submitted');
    expect(card).toHaveTextContent('Approved');
  });

  it('keeps at most 4 circles and counts the rest', () => {
    renderUi(
      <ReviewProgressCell
        progress={{
          ...progress,
          reviewers: [
            ...progress.reviewers,
            person('Ram Thapa', 'in_review'),
          ] as IProtocolReviewProgress['reviewers'],
        }}
      />,
    );
    expect(screen.getAllByTestId('review-progress-avatar')).toHaveLength(4);
    expect(screen.getByText('+1')).toBeInTheDocument();
  });

  it("opens a reviewer's details page on click, not the assistant secretary's", () => {
    function Location() {
      return <span data-testid="location">{useLocation().pathname}</span>;
    }
    render(
      <TestProvider>
        <MemoryRouter initialEntries={['/list']}>
          <Routes>
            <Route
              path="/list"
              element={
                <ReviewProgressCell
                  progress={progress}
                  getReviewerHref={(id) => `/auth/reviewers/${id}`}
                />
              }
            />
            <Route path="*" element={<Location />} />
          </Routes>
        </MemoryRouter>
      </TestProvider>,
    );
    const [asst, reviewer] = screen.getAllByTestId('review-progress-avatar');
    expect(asst).not.toHaveAttribute('role', 'link');
    fireEvent.click(reviewer);
    expect(screen.getByTestId('location')).toHaveTextContent(
      '/auth/reviewers/Sita Rai',
    );
  });

  it('says Unassigned when nobody is assigned', () => {
    renderUi(
      <ReviewProgressCell
        progress={{
          asst_secretary: null,
          reviewers: [],
          submitted: 0,
          total: 0,
        }}
      />,
    );
    expect(screen.getByText('Unassigned')).toBeInTheDocument();
  });
});

describe('protocolTableColumns', () => {
  const wrapper = ({ children }: PropsWithChildren) => (
    <MemoryRouter>{children}</MemoryRouter>
  );
  // Columns declared without an id use their accessor key
  const ids = (options: Parameters<typeof protocolTableColumns>[0]) =>
    renderHook(() => protocolTableColumns(options), {
      wrapper,
    }).result.current.map(
      (column) => column.id ?? (column as { accessorKey?: string }).accessorKey,
    );
  const secretary = { individualProtocol: false, showNextAction: true };

  it('replaces Stage and Assigned To with Next Action and Reviews, keeping the rest', () => {
    const original = ids({ status: 'under_review', individualProtocol: false });
    const secretaryIds = ids({ ...secretary, status: 'under_review' });
    expect([...secretaryIds].sort()).toEqual(
      [
        ...original.filter((id) => id !== 'stage' && id !== 'assigned_to'),
        'next_action',
        'review_progress',
      ].sort(),
    );
  });

  it('adds Next Action and Reviews on pending tabs without removing columns', () => {
    for (const status of ['all', 'new_submission'] as const) {
      const original = ids({ status, individualProtocol: false });
      const secretaryIds = ids({ ...secretary, status });
      expect(secretaryIds).toEqual(expect.arrayContaining(original));
      expect(secretaryIds).toContain('next_action');
      expect(secretaryIds).toContain('review_progress');
    }
  });

  it('keeps the original columns on drafts and terminal tabs', () => {
    for (const status of ['draft', 'approved'] as const) {
      expect(ids({ ...secretary, status })).toEqual(
        ids({ status, individualProtocol: false }),
      );
    }
  });

  it('leaves other roles without next action and reviews', () => {
    const original = ids({ status: 'under_review', individualProtocol: false });
    expect(original).toEqual(
      expect.arrayContaining(['protocol_num', 'stage', 'assigned_to']),
    );
    expect(original).not.toContain('next_action');
  });

  it('orders protocol (with title), PI, category, reviews, next action, status', () => {
    expect(ids({ ...secretary, status: 'under_review' })).toEqual([
      'serial_no',
      'protocol_num',
      'primary_investigators',
      'research_category_study_type',
      'review_progress',
      'next_action',
      'submission_date',
      'actions',
    ]);
    expect(ids({ ...secretary, status: 'all' })).toEqual([
      'serial_no',
      'protocol_num',
      'primary_investigators_enhanced',
      'research_category_study_type',
      'review_progress',
      'next_action',
      'payment_status',
      'status',
      'actions',
    ]);
  });

  it('shows Status only where a tab holds more than one status', () => {
    for (const status of [
      'new_submission',
      'initial_screening',
      'under_review',
      'approved',
      'completed',
    ] as const) {
      expect(ids({ status, individualProtocol: false })).not.toContain(
        'status',
      );
    }
    expect(ids({ status: 'all', individualProtocol: false })).toContain(
      'status',
    );
    expect(ids({ status: 'inactive', individualProtocol: false })).toContain(
      'status',
    );
    expect(
      ids({
        status: '' as never,
        stage: 'pending_resubmission',
        individualProtocol: false,
      }),
    ).toContain('status');
  });

  it('keeps S.N. and Protocol sticky on the left', () => {
    const columns = renderHook(
      () => protocolTableColumns({ status: 'all', individualProtocol: false }),
      { wrapper },
    ).result.current;
    const sticky = (id: string) =>
      (
        columns.find(
          (column) =>
            (column.id ?? (column as { accessorKey?: string }).accessorKey) ===
            id,
        )?.meta as { sticky?: { left: number } }
      )?.sticky;
    expect(sticky('serial_no')).toMatchObject({ left: 0 });
    expect(sticky('protocol_num')).toMatchObject({ left: 52 });
    expect(sticky('scientific_title')).toBeUndefined();
  });

  it('shows Not Paid when a protocol has no payment', () => {
    const columns = renderHook(
      () => protocolTableColumns({ status: 'all', individualProtocol: false }),
      { wrapper },
    ).result.current;
    const payment = columns.find((column) => column.id === 'payment_status');
    const Cell = payment?.cell as (props: unknown) => React.ReactNode;
    renderUi(
      <>
        {Cell({ row: { original: { payment_display: null } } })}
        {Cell({
          row: {
            original: {
              payment_display: { status: 'Verified', method: 'Bank Transfer' },
            },
          },
        })}
      </>,
    );
    expect(screen.getByText('Not Paid')).toBeInTheDocument();
    expect(screen.getByText('Verified')).toBeInTheDocument();
  });

  it('has no separate protocol type or submission type columns', () => {
    for (const status of ['all', 'under_review', 'new_submission'] as const) {
      const columns = ids({ status, individualProtocol: false });
      expect(columns).toContain('protocol_num');
      expect(columns).not.toContain('submission_type');
      expect(columns).not.toContain('protocol_type');
      expect(columns).not.toContain('protocol_type_enhanced');
    }
  });
});

describe('Next action chips', () => {
  const query = {
    data: {
      code: 200,
      data: {
        results: [],
        count: 0,
        action_counts: { mine: 3, waiting: 5 },
      },
    },
    isLoading: false,
  };

  function Search() {
    return <div data-testid="search">{useLocation().search}</div>;
  }

  it('filters the open tab to my actions, and clears on a second click', () => {
    (useFetch as unknown as Mock).mockReturnValue(
      query as unknown as ReturnType<typeof useFetch>,
    );
    render(
      <TestProvider>
        <MemoryRouter
          initialEntries={[
            '/auth/protocols/7/secretary?status=under_review&assigned_irc=7',
          ]}
        >
          <Routes>
            <Route
              path="/auth/protocols/:type/:role"
              element={
                <>
                  <ListProtocolTableHeader
                    defaultQuery={{ status: 'all', submission_type: '' }}
                    filteredTabs={[
                      { path: 'under_review', label: 'Under Review' },
                    ]}
                    url="protocols/about"
                  />
                  <Search />
                </>
              }
            />
          </Routes>
        </MemoryRouter>
      </TestProvider>,
    );
    const mine = screen.getByText('Needs my action (3)');
    expect(screen.getByText('Waiting on others (5)')).toBeInTheDocument();
    fireEvent.click(mine);
    expect(screen.getByTestId('search')).toHaveTextContent('action=mine');
    expect(screen.getByTestId('search')).toHaveTextContent(
      'status=under_review',
    );
    fireEvent.click(screen.getByText('Needs my action (3)'));
    expect(screen.getByTestId('search')).not.toHaveTextContent('action=');
  });

  it('is not shown without action counts (other roles)', () => {
    (useFetch as unknown as Mock).mockReturnValue({
      data: { code: 200, data: { results: [], count: 0 } },
      isLoading: false,
    } as unknown as ReturnType<typeof useFetch>);
    render(
      <TestProvider>
        <MemoryRouter initialEntries={['/auth/protocols/7/member?status=all']}>
          <Routes>
            <Route
              path="/auth/protocols/:type/:role"
              element={
                <ListProtocolTableHeader
                  defaultQuery={{ status: 'all', submission_type: '' }}
                  filteredTabs={[{ path: 'all', label: 'All' }]}
                  url="protocols/about"
                />
              }
            />
          </Routes>
        </MemoryRouter>
      </TestProvider>,
    );
    expect(screen.queryByTestId('action-chips')).toBeNull();
  });
});
