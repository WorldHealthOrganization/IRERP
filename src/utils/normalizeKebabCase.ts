export default function normalizeKebabCase(str: string): string {
  if (!str) return '';

  return str
    .replace(/[-_]/g, ' ')
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}
