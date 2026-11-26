export function objectToReadableText(obj: unknown, indent = 0) {
  // Handle null or undefined
  if (obj === null) return 'null';
  if (obj === undefined) return 'undefined';

  // Handle primitive types
  if (typeof obj !== 'object') return String(obj);

  // Create indentation using non-breaking spaces
  const space = '&nbsp;&nbsp;'.repeat(indent);

  // Handle arrays
  if (Array.isArray(obj)) {
    if (obj.length === 0) return '[]';
    const items = obj
      .map(
        (item): string =>
          `${space}&nbsp;&nbsp;${objectToReadableText(item, indent + 1)}`,
      )
      .join('<br>');
    return `[<br>${items}<br>${space}]`;
  }

  // Handle objects
  const entries = Object.entries(obj);
  if (entries.length === 0) return '{}';

  const properties = entries
    .map(
      ([key, value]): string =>
        `${space}&nbsp;&nbsp;${key}: ${objectToReadableText(value, indent + 1)}`,
    )
    .join('<br>');

  return `{<br>${properties}<br>${space}}`;
}
