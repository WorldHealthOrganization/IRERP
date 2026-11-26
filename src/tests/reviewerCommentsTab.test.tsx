import { TestProvider } from '@/tests/component/TestProvider';
import useProtocolComments from '@pages/auth/protocolReview/hooks/useProtocolComments';
import useProtocolReviewer from '@pages/auth/protocolReview/hooks/useProtocolReviewer';
import ReviewAndApprovalTabs from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewAndApprovalTabs';
import ReviewerComments from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewerComments';
import {
  filterByStatus,
  getCommenters,
} from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewerComments/utils/commenters.utils';
import ViewCommentsLink from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/components/protocolReviewers/components/ViewCommentsLink';
import useReviewSummary from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/hooks/useReviewSummary';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ReactNode } from 'react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

afterEach(() => cleanup());

// The test setup renders translation keys instead of the English text
const P = 'protocolReview.tabs.review.tabs.reviewerComments';
const ROLE = (role: string) => `${P}.roles.${role}`;

// Mantine's Select is slow to open in jsdom; a native select keeps the same
// options, value, disabled state and onChange
vi.mock('@mantine/core', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@mantine/core')>();
  type TOption = { value: string; label: string; disabled?: boolean };
  type TGroup = { group: string; items: TOption[] };
  const NativeSelect = (props: {
    data: (TOption | TGroup)[];
    value: string;
    onChange: (value: string) => void;
    'data-testid'?: string;
  }) => (
    <select
      data-testid={props['data-testid']}
      value={props.value}
      onChange={(event) => props.onChange(event.target.value)}
    >
      {props.data.map((entry) => {
        const renderOption = (option: TOption) => (
          <option
            key={option.value}
            value={option.value}
            disabled={option.disabled}
          >
            {option.label}
          </option>
        );
        return 'group' in entry ? (
          <optgroup key={entry.group} label={entry.group}>
            {entry.items.map(renderOption)}
          </optgroup>
        ) : (
          renderOption(entry)
        );
      })}
    </select>
  );
  return { ...actual, Select: NativeSelect };
});
vi.mock('@pages/auth/protocolReview/hooks/useProtocolComments', () => ({
  default: vi.fn(),
}));
vi.mock('@pages/auth/protocolReview/hooks/useProtocolReviewer', () => ({
  default: vi.fn(),
}));
vi.mock(
  '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/hooks/useReviewSummary',
  () => ({ default: vi.fn() }),
);
vi.mock('@hooks/comments/useCommentBulkActionsMutation', () => ({
  default: () => ({ mutate: vi.fn(), isPending: false }),
  useCommentBulkResolveMutation: () => ({ mutate: vi.fn(), isPending: false }),
}));
vi.mock('@components/comment/commentActions', () => ({
  default: () => <span data-testid="comment-actions" />,
}));
vi.mock(
  '@pages/auth/protocolReview/reviewPages/reviewAndApproval/components/ReviewerProfileWrapper',
  () => ({
    default: ({ data }: { data: { reviewer_name: string } }) => (
      <div data-testid="selected-reviewer-card">{data.reviewer_name}</div>
    ),
  }),
);
vi.mock(
  '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary',
  () => ({ default: () => <div>summary panel</div> }),
);
vi.mock(
  '@pages/auth/protocolReview/reviewPages/reviewAndApproval/decision',
  () => ({ default: () => <div>decision panel</div> }),
);

const comment = (
  id: number,
  name: string,
  role: string,
  reviewer: number | null = null,
  extra: Record<string, unknown> = {},
) => ({
  id,
  created_by_fullname: name,
  comment_by: role,
  reviewer,
  field_name: 'sample_size',
  tab: 'methodology',
  comment_text: `comment ${id}`,
  is_actionable: true,
  is_resolved: false,
  visible_to_submitter: true,
  created_at: '2026-10-20',
  replies: [],
  ...extra,
});

// The secretariat sees names
const named = [
  {
    tab: 'methodology',
    comments: [
      comment(1, 'Dr Asha', 'reviewer', 11),
      comment(2, 'Dr Bina', 'reviewer', 12, { visible_to_submitter: false }),
      comment(3, 'Sita Sec', 'secretary', null, { is_resolved: true }),
    ],
  },
  {
    tab: 'ethics',
    comments: [comment(4, 'Dr Asha', 'reviewer', 11)],
  },
];

// Reviewers and researchers get other people's names hidden
const masked = [
  {
    tab: 'methodology',
    comments: [
      comment(1, 'Anonymous', 'reviewer', 11),
      comment(2, 'Anonymous', 'reviewer', 12),
      comment(3, 'Anonymous', 'secretary'),
      comment(4, 'Anonymous', 'reviewer', 11),
    ],
  },
];

const reviewers = [
  {
    id: 11,
    reviewer_name: 'Dr Asha',
    reviewer_role: 'reviewer',
    reviewer_status: 'accepted',
    status: 'completed',
  },
  {
    id: 13,
    reviewer_name: 'Dr Chandra',
    reviewer_role: 'reviewer',
    reviewer_status: 'accepted',
    status: 'assigned',
  },
];

const roleLabel = (role: string, number?: number) =>
  number ? `${role} ${number}` : role;

const setComments = (data: unknown[]) =>
  vi
    .mocked(useProtocolComments)
    .mockReturnValue([data, { isLoading: false }] as never);

const setRole = (role: Record<string, boolean>) =>
  vi.mocked(useReviewSummary).mockReturnValue({
    isSecretaryRole: false,
    isReviewer: false,
    isSubmitter: false,
    stage: 'initial_submission',
    protocol: { permissions: { can_comment: true } },
    ...role,
  } as never);

function LocationProbe() {
  return <div data-testid="location">{useLocation().search}</div>;
}

const renderAt = (node: ReactNode, entry = '/protocol/1/review') =>
  render(
    <TestProvider>
      <MemoryRouter initialEntries={[entry]}>
        <Routes>
          <Route
            path="/protocol/:id/:type"
            element={
              <>
                {node}
                <LocationProbe />
              </>
            }
          />
        </Routes>
      </MemoryRouter>
    </TestProvider>,
  );

const commentTexts = () =>
  screen.getAllByTestId('comment-text').map((c) => c.textContent);

beforeEach(() => {
  setRole({ isSecretaryRole: true });
  vi.mocked(useProtocolReviewer).mockReturnValue([
    reviewers,
    { isLoading: false },
  ] as never);
});

describe('Commenters', () => {
  test('one per person with names, secretariat first', () => {
    expect(
      getCommenters(named as never, roleLabel).map((c) => [c.label, c.count]),
    ).toEqual([
      ['Sita Sec', 1],
      ['Dr Asha', 2],
      ['Dr Bina', 1],
    ]);
  });

  test('hidden names become numbered reviewers and roles', () => {
    expect(
      getCommenters(masked as never, roleLabel).map((c) => c.label),
    ).toEqual(['secretary', 'reviewer 1', 'reviewer 2']);
  });

  test('status filters: to send, internal, resolved', () => {
    const ids = (status: 'to_send' | 'internal' | 'resolved') =>
      filterByStatus(named as never, status).flatMap((g) =>
        g.comments.map((c) => c.id),
      );
    expect(ids('to_send')).toEqual([1, 4]);
    expect(ids('internal')).toEqual([2]);
    expect(ids('resolved')).toEqual([3]);
  });
});

describe('Reviewers & Comments tab', () => {
  // The options of a dropdown (a native select in these tests)
  const optionsOf = async (testId: string) => [
    ...screen.getByTestId(testId).querySelectorAll('option'),
  ];
  const choose = (testId: string, text: string) => {
    const option = [
      ...screen.getByTestId(testId).querySelectorAll('option'),
    ].find((o) => o.textContent?.includes(text)) as HTMLOptionElement;
    return userEvent.selectOptions(screen.getByTestId(testId), option);
  };

  test('the person dropdown lists everyone, reviewers without comments too', async () => {
    setComments(named);
    renderAt(<ReviewerComments />);
    const options = (await optionsOf('person-filter')).map(
      (o) => o.textContent,
    );
    // Everyone, Sita, Asha, Bina, then Chandra who has no comments
    expect(options).toHaveLength(5);
    expect(options[0]).toContain(`${P}.everyone`);
    expect(options[4]).toContain('Dr Chandra');
  });

  test('the lead secretary and site secretary keep their own roles', async () => {
    vi.mocked(useProtocolReviewer).mockReturnValue([
      [
        ...reviewers,
        {
          id: 20,
          reviewer_name: 'Ram Lead',
          reviewer_role: 'secretary',
          reviewer_status: 'accepted',
          status: 'assigned',
        },
        {
          id: 21,
          reviewer_name: 'Gita Site',
          reviewer_role: 'site_secretary',
          reviewer_status: 'accepted',
          status: 'assigned',
        },
      ],
      { isLoading: false },
    ] as never);
    setComments(named);
    renderAt(<ReviewerComments />);
    const options = (await optionsOf('person-filter')).map(
      (o) => o.textContent ?? '',
    );
    const lead = options.find((o) => o.includes('Ram Lead')) ?? '';
    const site = options.find((o) => o.includes('Gita Site')) ?? '';
    expect(lead).toContain(ROLE('secretary'));
    expect(lead).not.toContain(ROLE('reviewer'));
    expect(site).toContain(ROLE('siteSecretary'));
    // Secretariat before reviewers
    expect(options.indexOf(lead)).toBeLessThan(
      options.findIndex((o) => o.includes('Dr Chandra')),
    );
  });

  test('unassigned reviewers are grouped apart and show why they left', async () => {
    vi.mocked(useProtocolReviewer).mockReturnValue([
      [
        ...reviewers,
        {
          id: 30,
          reviewer_name: 'Dr Old',
          reviewer_role: 'reviewer',
          reviewer_status: 'unassigned',
          status: 'assigned',
          unassign_remarks: 'Conflict of interest',
          unassigned_at: '2026-10-20T10:00:00Z',
        },
      ],
      { isLoading: false },
    ] as never);
    setComments(named);
    renderAt(<ReviewerComments />);
    const groups = screen
      .getByTestId('person-filter')
      .querySelectorAll('optgroup');
    expect(groups).toHaveLength(2);
    expect(groups[1].getAttribute('label')).toBe(`${P}.pastPeople`);
    expect(groups[1].textContent).toContain('Dr Old');
    expect(groups[0].textContent).not.toContain('Dr Old');

    await choose('person-filter', 'Dr Old');
    const summary = screen.getByTestId('reviewer-summary').textContent;
    expect(summary).toContain('Dr Old');
    expect(summary).toContain('history.reason');
  });

  test('choosing a reviewer shows a summary line and only their comments', async () => {
    setComments(named);
    renderAt(<ReviewerComments />);
    await choose('person-filter', 'Dr Asha');
    expect(screen.getByTestId('reviewer-summary').textContent).toContain(
      'Dr Asha',
    );
    expect(commentTexts()).toEqual(['comment 1', 'comment 4']);
    expect(screen.getByTestId('location').textContent).toContain('commenter=');
  });

  test('the status filter shows what goes to the researcher; bulk actions once selected', async () => {
    setComments(named);
    renderAt(<ReviewerComments />, '/protocol/1/review?commentStatus=to_send');
    expect(commentTexts()).toEqual(['comment 1', 'comment 4']);
    expect(screen.queryByTestId('bulk-actions')).toBeNull();
    await userEvent.click(screen.getByTestId('select-all'));
    expect(screen.getByTestId('bulk-actions')).toBeTruthy();
  });

  test('the section dropdown lists the form sections in order, empty ones disabled', async () => {
    setComments(named);
    renderAt(<ReviewerComments />);
    const options = await optionsOf('section-filter');
    // All + the 8 protocol form steps
    expect(options).toHaveLength(9);
    expect(options.filter((o) => o.disabled)).toHaveLength(6);
    const ethics = options.find((o) =>
      o.textContent?.includes('ethicsAndRisk'),
    ) as HTMLElement;
    expect(ethics.textContent?.startsWith('4 · ')).toBe(true);
    await choose('section-filter', 'ethicsAndRisk');
    expect(commentTexts()).toEqual(['comment 4']);
  });

  test('each comment shows who wrote it with their role and one status', () => {
    setComments(named);
    renderAt(<ReviewerComments />);
    const first = screen.getAllByTestId('readable-comment')[0];
    expect(first.textContent).toContain('Dr Asha');
    expect(first.textContent).toContain(ROLE('reviewer'));
    expect(within(first).getAllByTestId(/comment-tag-/)).toHaveLength(1);
  });

  test('reviewers see numbered reviewers instead of names, no status filter', async () => {
    setRole({ isReviewer: true });
    setComments(masked);
    renderAt(<ReviewerComments />);
    expect(screen.queryByTestId('comment-status-filter')).toBeNull();
    const options = (await optionsOf('person-filter'))
      .map((o) => o.textContent)
      .join('|');
    expect(options).toContain(ROLE('reviewerNumber'));
    expect(options).not.toContain('Anonymous');
    expect(screen.queryByTestId('reviewer-summary')).toBeNull();
  });

  test('the secretariat opens on the comments for the researcher, clearly marked', () => {
    setComments(named);
    renderAt(<ReviewerComments />);
    // Only the flagged comments that go to the researcher, with a note and counts
    expect(commentTexts()).toEqual(['comment 1', 'comment 4']);
    expect(screen.getByTestId('for-researcher-note')).toBeTruthy();
    const filter =
      screen.getByTestId('comment-status-filter').textContent ?? '';
    expect(filter).toContain(`${P}.status.to_send (2)`);
    expect(filter).toContain(`${P}.status.internal (1)`);
    screen
      .getAllByTestId('readable-comment')
      .forEach((card) => expect(card.dataset.forResearcher).toBe('true'));
  });

  test('the status is a row of tabs above the list', async () => {
    setComments(named);
    renderAt(<ReviewerComments />);
    const tabs = screen.getAllByRole('tab');
    expect(tabs).toHaveLength(4);
    expect(screen.getByRole('tab', { selected: true }).textContent).toContain(
      `${P}.status.to_send (2)`,
    );
    await userEvent.click(
      screen.getByRole('tab', { name: new RegExp(`${P}.status.all`) }),
    );
    expect(commentTexts()).toHaveLength(4);
  });

  test('choosing All keeps showing every comment, flagged ones still marked', async () => {
    setComments(named);
    renderAt(<ReviewerComments />, '/protocol/1/review?commentStatus=all');
    expect(commentTexts()).toHaveLength(4);
    const marked = screen
      .getAllByTestId('readable-comment')
      .filter((card) => card.dataset.forResearcher === 'true');
    expect(marked).toHaveLength(2);
  });

  test('the researcher gets no form links or bulk actions', () => {
    setRole({ isSubmitter: true });
    setComments(masked);
    renderAt(<ReviewerComments />, '/protocol/1/review?commentStatus=to_send');
    expect(screen.queryByText(`${P}.openInForm`)).toBeNull();
    expect(screen.queryByTestId('select-all')).toBeNull();
  });
});

describe('View comments link', () => {
  test('opens the comments tab on that reviewer', async () => {
    setComments(named);
    renderAt(<ViewCommentsLink reviewerName="Dr Asha" />);
    await userEvent.click(screen.getByTestId('view-reviewer-comments'));
    const search = screen.getByTestId('location').textContent ?? '';
    expect(search).toContain('reviewTab=reviewer-comments');
    expect(new URLSearchParams(search).get('commenter')).toBe('name:Dr Asha');
  });

  test('hidden for a reviewer without comments', () => {
    setComments(named);
    renderAt(<ViewCommentsLink reviewerName="Dr Chandra" />);
    expect(screen.queryByTestId('view-reviewer-comments')).toBeNull();
  });
});

describe('Who gets the tab', () => {
  const hasTab = () =>
    screen
      .getAllByRole('tab')
      .some((t) => t.textContent?.includes(`${P}.title`));

  test('secretary and reviewer', () => {
    setComments(named);
    renderAt(<ReviewAndApprovalTabs />);
    expect(hasTab()).toBe(true);
    cleanup();
    setRole({ isReviewer: true });
    renderAt(<ReviewAndApprovalTabs />);
    expect(hasTab()).toBe(true);
  });

  test('researcher only once comments were sent to them', () => {
    setRole({ isSubmitter: true });
    setComments([]);
    renderAt(<ReviewAndApprovalTabs />);
    expect(hasTab()).toBe(false);
    cleanup();
    setComments(masked);
    renderAt(<ReviewAndApprovalTabs />);
    expect(hasTab()).toBe(true);
  });

  test('not for other roles such as the chairperson', () => {
    setRole({});
    setComments(named);
    renderAt(<ReviewAndApprovalTabs />);
    expect(hasTab()).toBe(false);
  });
});
