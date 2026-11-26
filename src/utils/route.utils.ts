export function createRoutePath<T extends object = Record<string, string>>(
  keys: T,
  path: string,
  queryParams?: string,
): string {
  let newPath = path;

  // Replace provided keys first. Prefer replacing the optional form (`:key?`)
  // then the required form (`:key`). We URI-encode values so they are safe in URLs.
  Object.entries(keys).forEach(([key, value]) => {
    // If value is empty string or null/undefined, treat as not provided (don't inject).
    if (value == null || value === '') {
      return;
    }

    const encoded = encodeURIComponent(value);

    // replace :key? (optional) occurrences
    newPath = newPath.replace(new RegExp(`:${key}\\?`, 'g'), encoded);
    // replace :key occurrences (non-optional)
    newPath = newPath.replace(new RegExp(`:${key}(?!\\?)`, 'g'), encoded);
  });

  // Remove any remaining optional params (e.g. '/foo/:id?' or ':id?')
  // We remove the whole segment including a leading slash if present.
  newPath = newPath.replace(/\/?:[A-Za-z0-9_-]+\?/g, '');

  // Collapse duplicate slashes that might have been introduced
  newPath = newPath.replace(/\/{2,}/g, '/');

  // Remove trailing slash (but keep root '/')
  if (newPath.length > 1 && newPath.endsWith('/')) {
    newPath = newPath.slice(0, -1);
  }

  return newPath + (queryParams ? `?${queryParams}` : '');
}
