import { IProtocolListItem } from '@/interface/protocol.interface';
import useAssignedProtocolTableColumns from '@/pages/auth/assignedProtocols/components/AssignedProtocolTableColumns';
import { TestProvider } from '@/tests/component/TestProvider';
import { render, renderHook, screen } from '@testing-library/react';
import { PropsWithChildren } from 'react';
import { MemoryRouter } from 'react-router-dom';

const wrapper = ({ children }: PropsWithChildren) => (
  <TestProvider>
    <MemoryRouter>{children}</MemoryRouter>
  </TestProvider>
);

function getColumns() {
  return renderHook(() => useAssignedProtocolTableColumns(), { wrapper }).result
    .current;
}

function renderColumn(id: string, original: Partial<IProtocolListItem>) {
  const column = getColumns().find(
    (c) =>
      (c as { accessorKey?: string }).accessorKey === id ||
      (c as { id?: string }).id === id,
  );
  const Cell = column?.cell as (props: unknown) => React.ReactNode;
  return render(<>{Cell({ row: { original } })}</>, { wrapper });
}

function renderPi(original: Partial<IProtocolListItem>) {
  return renderColumn('primary_investigators', original);
}

describe('Assigned protocols PI column', () => {
  it('shows Restricted when the reviewer may not see the research team', () => {
    renderPi({ can_view_research_team: false, primary_investigators: [] });
    expect(screen.getByTestId('pi-restricted')).toHaveTextContent('Restricted');
  });

  it('shows the PI otherwise', () => {
    renderPi({
      can_view_research_team: true,
      primary_investigators: [
        { id: '1', fullname: 'Mandeep Pathak', affiliation: [] },
      ] as unknown as IProtocolListItem['primary_investigators'],
    });
    expect(screen.getByText('Mandeep Pathak')).toBeInTheDocument();
  });
});

describe('Assigned protocols Next Action and Reviews columns', () => {
  const nextAction = {
    key: 'submit_review',
    group: 'action',
    label: 'Submit review',
    hint: 'Submit your review.',
    is_my_action: true,
    lead_name: null,
    stage: null,
  } as unknown as IProtocolListItem['next_action'];

  it('adds Next Action and Reviews before the actions', () => {
    const ids = getColumns().map(
      (c) =>
        (c as { id?: string }).id ??
        (c as { accessorKey?: string }).accessorKey,
    );
    expect(ids.slice(-3)).toEqual([
      'next_action',
      'review_progress',
      'actions',
    ]);
  });

  it("shows the reviewer's own next action", () => {
    renderColumn('next_action', { next_action: nextAction });
    expect(screen.getByTestId('next-action')).toHaveTextContent(
      'Submit review',
    );
  });

  it("restricts other reviewers' progress for a reviewer", () => {
    renderColumn('review_progress', {
      assigned_as: 'reviewer',
      review_progress: null,
    });
    expect(screen.getByTestId('reviews-restricted')).toHaveTextContent(
      'Restricted',
    );
  });

  it('shows the review progress to an assistant secretary', () => {
    renderColumn('review_progress', {
      assigned_as: 'assistant_secretary',
      review_progress: {
        asst_secretary: null,
        reviewers: [
          {
            profile_id: 1,
            name: 'Sita Rai',
            image: null,
            status: 'submitted',
            assigned_date: '2026-09-01',
            deadline: null,
            submitted_date: '2026-09-05',
            decision: null,
          },
        ],
        submitted: 1,
        total: 2,
      } as unknown as IProtocolListItem['review_progress'],
    });
    expect(screen.getByTestId('review-progress')).toHaveTextContent('1/2');
    expect(screen.queryByTestId('reviews-restricted')).not.toBeInTheDocument();
  });
});
