export function isNotEmptyArray(arr: unknown): boolean {
  return Array.isArray(arr) && arr.length > 0;
}

export function isEmptyArray(arr: unknown): boolean {
  if (!Array.isArray(arr)) return true;
  return Array.isArray(arr) && arr.length === 0;
}

export const sortObjectKeys = <T>(value: T): T => {
  if (Array.isArray(value)) {
    return value.map(sortObjectKeys) as T;
  }

  if (value !== null && typeof value === 'object') {
    return Object.keys(value as Record<string, unknown>)
      .sort()
      .reduce(
        (sorted, key) => {
          sorted[key] = sortObjectKeys((value as Record<string, unknown>)[key]);
          return sorted;
        },
        {} as Record<string, unknown>,
      ) as T;
  }

  return value;
};
