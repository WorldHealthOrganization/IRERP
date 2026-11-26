import { hasActiveFilters } from '@utils/activeFilters';
import { describe, expect, it } from 'vitest';

describe('hasActiveFilters', () => {
  const defaultQuery = { query: '', role: '' };

  it('returns false when filters match defaults', () => {
    expect(
      hasActiveFilters<Record<string, unknown>>(defaultQuery, defaultQuery),
    ).toBe(false);
  });

  it('returns false when filters are empty', () => {
    expect(hasActiveFilters<Record<string, unknown>>({}, {})).toBe(false);
  });

  it('returns true when a filter differs from default', () => {
    expect(
      hasActiveFilters<Record<string, unknown>>(
        { query: 'alice' },
        defaultQuery,
      ),
    ).toBe(true);
    expect(
      hasActiveFilters<Record<string, unknown>>(
        { role: 'admin' },
        defaultQuery,
      ),
    ).toBe(true);
  });

  it('ignores pagination/sort keys', () => {
    expect(
      hasActiveFilters<Record<string, unknown>>(
        { offset: '40', limit: '20', sort_by: 'name' },
        {},
      ),
    ).toBe(false);
  });

  it('ignores tab/fixed keys passed via ignoreKeys', () => {
    expect(
      hasActiveFilters<Record<string, unknown>>(
        { status: 'under_review' },
        defaultQuery,
        ['status'],
      ),
    ).toBe(false);
  });

  it('still detects a real filter besides ignored keys', () => {
    expect(
      hasActiveFilters<Record<string, unknown>>(
        { status: 'under_review', query: 'alice' },
        defaultQuery,
        ['status'],
      ),
    ).toBe(true);
  });

  it('treats undefined/null as empty', () => {
    expect(
      hasActiveFilters<Record<string, unknown>>(
        { query: undefined, role: null },
        defaultQuery,
      ),
    ).toBe(false);
  });

  it('handles undefined/null filters and defaultQuery', () => {
    expect(
      hasActiveFilters<Record<string, unknown>>(undefined, undefined),
    ).toBe(false);
    expect(hasActiveFilters<Record<string, unknown>>(null)).toBe(false);
  });
});
