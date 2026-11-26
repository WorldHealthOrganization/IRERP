import useCommentForm from '@components/ViewComponents/hooks/useCommentForm';
import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

describe('useCommentForm', () => {
  it('converts the kebab-case tab to snake_case', () => {
    const { result } = renderHook(() =>
      useCommentForm({
        protocol: 1,
        tab: 'about-your-research',
        field: 'title',
      }),
    );

    expect(result.current.values.tab).toBe('about_your_research');
    expect(result.current.values.field_name).toBe('title');
  });

  // Fields can render on a route without a :step param; the hook used to
  // throw from kebabToSnakeCase(undefined) and take the whole page down.
  it('does not throw when the route has no step', () => {
    expect(() =>
      renderHook(() =>
        useCommentForm({
          protocol: 1,
          tab: undefined as unknown as string,
          field: 'title',
        }),
      ),
    ).not.toThrow();

    const { result } = renderHook(() =>
      useCommentForm({
        protocol: 1,
        tab: undefined as unknown as string,
        field: 'title',
      }),
    );
    expect(result.current.values.tab).toBe('');
  });
});
