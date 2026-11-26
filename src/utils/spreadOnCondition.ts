export default function spreadOnCondition(
  condition: boolean,
  item: unknown[] | unknown,
): unknown[] | Record<string, unknown> {
  if (condition) {
    return Array.isArray(item) ? item : (item as Record<string, unknown>);
  }
  return Array.isArray(item) ? [] : {};
}
