export function prettyJoin(
  ...args: (string | number | null | undefined)[]
): string {
  return args.filter(Boolean).map(String).join(' ');
}

export function prettyJoinWithComma(
  ...args: (string | number | null | undefined)[]
): string {
  return args.filter(Boolean).map(String).join(', ');
}

// Both converters tolerate a missing value (an optional route param, an
// absent API field) and return '' instead of throwing.
export function kebabToSnakeCase<
  P extends string = string,
  R extends string = string,
>(str?: P | null): R {
  return (str ?? '').replace(/-/g, '_') as R;
}

export function snakeToKebabCase<
  P extends string = string,
  R extends string = string,
>(str?: P | null): R {
  return (str ?? '').replace(/_/g, '-') as R;
}

export default function currencyFormatter(
  amount: number,
  currency?: string,
): string {
  return new Intl.NumberFormat('en', {
    style: 'currency',
    currency: currency || 'NPR',
  }).format(Number(amount || 0));
}

export function isSnakeCase(str: string): boolean {
  return /^[a-z0-9]+(?:_[a-z0-9]+)*$/.test(str) && !/[A-Z]/.test(str);
}
