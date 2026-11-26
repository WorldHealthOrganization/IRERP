import useFieldCommentMeta from '@hooks/comments/useFieldCommentMeta';
import { renderHook } from '@testing-library/react';
import { PropsWithChildren } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  counts: {} as Record<string, unknown>,
  enabled: {} as Record<string, unknown>,
  flagged: {} as Record<string, unknown>,
  isFetched: true,
  tabs: [] as string[],
}));

vi.mock('@hooks/comments/usePageComments', () => ({
  usePageComments: (_id: ID, tab: string) => {
    mocks.tabs.push(tab);
    return [mocks.counts, { isFetched: mocks.isFetched, isLoading: false }];
  },
}));
vi.mock('@hooks/comments/useCommentEnabled', () => ({
  default: () => [mocks.enabled, { isLoading: false }],
}));
vi.mock('@hooks/comments/useCommentFlagged', () => ({
  default: () => [mocks.flagged, { isLoading: false }],
}));

function renderMeta(reference: string, step = 'methodology') {
  const wrapper = ({ children }: PropsWithChildren) => (
    <MemoryRouter initialEntries={[`/auth/protocol/edit/2702/${step}`]}>
      <Routes>
        <Route path="/auth/protocol/:type/:id/:step" element={children} />
      </Routes>
    </MemoryRouter>
  );
  return renderHook(() => useFieldCommentMeta(reference), { wrapper }).result
    .current;
}

describe('useFieldCommentMeta', () => {
  beforeEach(() => {
    mocks.counts = {};
    mocks.enabled = {};
    mocks.flagged = {};
    mocks.isFetched = true;
    mocks.tabs = [];
  });

  it('should resolve top-level field meta', () => {
    mocks.counts = { limitation_and_bias: 1 };
    mocks.enabled = { limitation_and_bias: true };
    mocks.flagged = { limitation_and_bias: true };

    expect(renderMeta('limitation_and_bias')).toEqual({
      comments: 1,
      withComment: true,
      withFlagged: true,
    });
  });

  it('should resolve nested list item field meta', () => {
    mocks.counts = { 'secondary_outcomes.0.metric': 2 };
    mocks.enabled = { 'secondary_outcomes.0.metric': true };
    mocks.flagged = { 'secondary_outcomes.0.metric': true };

    expect(renderMeta('secondary_outcomes.0.metric')).toEqual({
      comments: 2,
      withComment: true,
      withFlagged: true,
    });
    expect(renderMeta('secondary_outcomes.1.metric')).toEqual({
      comments: 0,
      withComment: false,
      withFlagged: false,
    });
  });

  it('should resolve page-prefixed references with or without prefix keys', () => {
    mocks.counts = { 'research_team.supervisor.0.file_cv': 3 };
    mocks.enabled = { 'supervisor.1.file_cv': true };

    expect(
      renderMeta('research_team.supervisor.0.file_cv', 'research-team')
        .comments,
    ).toBe(3);
    expect(
      renderMeta('research_team.supervisor.1.file_cv', 'research-team')
        .withComment,
    ).toBe(true);
  });

  it('should query comments with the snake_case tab of the route step', () => {
    renderMeta('countries_name', 'implementation-plan');
    expect(mocks.tabs).toContain('implementation_plan');
  });

  it('should respect comments explicitly disabled for a field', () => {
    mocks.counts = { data_analysis: 4 };
    mocks.enabled = { data_analysis: false };

    expect(renderMeta('data_analysis').withComment).toBe(false);
  });

  it('should keep fields with existing comments commentable when not listed', () => {
    mocks.counts = { 'primary_outcome.name': 1 };

    expect(renderMeta('primary_outcome.name').withComment).toBe(true);
    expect(renderMeta('primary_outcome.metric').withComment).toBe(false);
  });

  it('should return empty meta until page comments are fetched', () => {
    mocks.isFetched = false;
    mocks.counts = { limitation_and_bias: 1 };
    mocks.enabled = { limitation_and_bias: true };
    mocks.flagged = { limitation_and_bias: true };

    expect(renderMeta('limitation_and_bias')).toEqual({
      comments: 0,
      withComment: false,
      withFlagged: false,
    });
  });
});
