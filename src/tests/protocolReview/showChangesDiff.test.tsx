import { PROTOCOL_STAGES, ROLES } from '@/constants/protocols';
import {
  IAboutYourResearchFields,
  ProtocolReviewParams,
} from '@/interface/protocol.interface';
import queryClient from '@/libs/queryClient';
import {
  resetProtocolView,
  selectProtocolReview,
} from '@/redux/slices/protocol.slice';
import { store } from '@/redux/store';
import { TestProvider } from '@/tests/component/TestProvider';
import ReduxViewComponent from '@components/ViewComponents/ReduxViewComponent';
import ProtocolReviewPageTitle from '@pages/auth/protocolReview/components/ProtocolReviewPageTitle';
import HistoryProvider from '@pages/auth/protocolReview/contexts/fieldHistory';
import useProtocolReviewInitializer from '@pages/auth/protocolReview/hooks/useProtocolReviewInitializer';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@hooks/useUserQuery', () => ({
  useUserQuery: () => ({ data: undefined, isLoading: true }),
}));

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

const baseSections = ({
  scientificTitle,
  stage = PROTOCOL_STAGES.REVISED_RESUBMISSION,
  isAmendment = false,
}: {
  scientificTitle: string;
  stage?: PROTOCOL_STAGES;
  isAmendment?: boolean;
}) => ({
  id: stage === PROTOCOL_STAGES.REVISED_RESUBMISSION ? 2 : 1,
  summary: { stage, is_amendment: isAmendment },
  about: {
    id: stage === PROTOCOL_STAGES.REVISED_RESUBMISSION ? 2 : 1,
    scientific_title: scientificTitle,
    procedure_coding: ['Not Applicable'],
    health_conditions: ['Not Applicable'],
    has_conflict_of_interest_for_secretary: false,
  },
  research_team: {
    is_student_research: false,
    members: [],
  },
  review_and_approval: { has_assigned_ms: true },
  permissions: { role: ROLES.SECRETARY },
});

function seedPreviousHistory({
  previous,
  results = [],
}: {
  previous?: boolean;
  results?: unknown[];
}) {
  const historyResults = previous
    ? [
        {
          id: 2,
          version: 2,
          submission: 2,
          created_at: '2026-01-02',
          updated_at: '2026-01-02',
          history: baseSections({ scientificTitle: 'New Title Beta' }),
        },
        {
          id: 1,
          version: 1,
          submission: 1,
          created_at: '2026-01-01',
          updated_at: '2026-01-01',
          history: baseSections({ scientificTitle: 'Old Title Alpha' }),
        },
      ]
    : results;
  queryClient.setQueryData(['previous-protocol', '1'], {
    data: {
      results: historyResults,
      count: historyResults.length,
      next: null,
      previous: null,
    },
  });
}

function seedProtocol({
  stage = PROTOCOL_STAGES.REVISED_RESUBMISSION,
  isAmendment = false,
  scientificTitle = 'New Title Beta',
}: {
  stage?: PROTOCOL_STAGES;
  isAmendment?: boolean;
  scientificTitle?: string;
} = {}) {
  queryClient.setQueryData(['dwarf-protocol-object', '1'], {
    data: baseSections({ scientificTitle, stage, isAmendment }),
  });
}

function CurrentProtocolHarness() {
  const { id } = useParams<ProtocolReviewParams>();
  useProtocolReviewInitializer({ id: id as ID });
  const { about } = useSelector(selectProtocolReview);
  return (
    <>
      <ProtocolReviewPageTitle titleTranslationKey="protocolReview.tabs.aboutResearch.title" />
      <ReduxViewComponent
        reference="scientific_title"
        reduxState={about as IAboutYourResearchFields}
        type="text"
        label="Scientific Title"
      />
    </>
  );
}

function renderHarness() {
  return render(
    <TestProvider>
      <HistoryProvider>
        <MemoryRouter
          initialEntries={['/auth/protocol-review/submission/1/about']}
        >
          <Routes>
            <Route
              path="/auth/protocol-review/:type/:id/:step"
              element={<CurrentProtocolHarness />}
            />
          </Routes>
        </MemoryRouter>
      </HistoryProvider>
    </TestProvider>,
  );
}

const scientificTitleField = () =>
  (store.getState().protocol.form.about as IAboutYourResearchFields)
    .scientific_title;

describe('ProtocolReview Show Changes diff', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    queryClient.clear();
    store.dispatch(resetProtocolView());
  });

  it('populates oldValue and renders the diff when a previous version exists', async () => {
    seedProtocol();
    seedPreviousHistory({ previous: true });

    renderHarness();

    await waitFor(() => {
      expect(scientificTitleField().oldValue).toBe('Old Title Alpha');
      expect(scientificTitleField().value).toBe('New Title Beta');
    });

    const showChangesButton = await screen.findByRole('button', {
      name: 'Show Changes',
    });
    expect(showChangesButton).toBeInTheDocument();

    const user = userEvent.setup();
    await user.click(showChangesButton);

    expect(screen.getByText('Previous Version')).toBeInTheDocument();
    expect(screen.getByText('Latest Version')).toBeInTheDocument();
  });

  it('hides the Show Changes button when there is no previous version', async () => {
    seedProtocol();
    seedPreviousHistory({ previous: false, results: [] });

    renderHarness();

    await waitFor(() => {
      expect(scientificTitleField().value).toBe('New Title Beta');
    });

    expect(
      screen.queryByRole('button', { name: 'Show Changes' }),
    ).not.toBeInTheDocument();
  });

  it('loads the previous version and shows the button for an amendment in initial submission', async () => {
    seedProtocol({
      stage: PROTOCOL_STAGES.INITIAL_SUBMISSION,
      isAmendment: true,
    });
    seedPreviousHistory({ previous: true });

    renderHarness();

    await waitFor(() => {
      expect(scientificTitleField().oldValue).toBe('Old Title Alpha');
    });

    expect(
      screen.getByRole('button', { name: 'Show Changes' }),
    ).toBeInTheDocument();
  });
});
