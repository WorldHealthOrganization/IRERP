const DEFAULT_IGNORED_KEYS = [
  'offset',
  'limit',
  'sort_by',
  'order',
  'pageIndex',
  'pageSize',
];

/**
 * Checks whether any user-controllable filter differs from its default value.
 *
 * Keys listed in `ignoreKeys` (tab/status navigation keys, fixed defaults like
 * `irc`/`type`) are excluded, so a "Clear Filters" button only shows when
 * search/select/date controls actually carry a value.
 */
export function hasActiveFilters<T extends Record<string, unknown>>(
  filters?: Partial<T> | null,
  defaultQuery: Partial<T> | null = {},
  ignoreKeys: string[] = [],
): boolean {
  const ignored = new Set([...DEFAULT_IGNORED_KEYS, ...ignoreKeys]);
  const keys = new Set<string>([
    ...Object.keys(filters ?? {}),
    ...Object.keys(defaultQuery ?? {}),
  ]);

  for (const key of keys) {
    if (ignored.has(key)) continue;

    const value = filters?.[key];
    const defaultValue = defaultQuery?.[key];

    if (String(value ?? '') !== String(defaultValue ?? '')) {
      return true;
    }
  }

  return false;
}
