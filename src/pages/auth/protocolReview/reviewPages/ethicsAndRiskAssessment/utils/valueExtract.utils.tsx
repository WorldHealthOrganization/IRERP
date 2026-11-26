export function getValues(prefix: unknown): string[] {
  if (!Array.isArray(prefix)) return [];

  return prefix.map((item) => item.value);
}
