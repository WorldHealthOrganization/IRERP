import type { z } from 'zod';

export function handleInvalidUnionErrors({
  messages,
}: {
  messages?: { invalidUnionMessage?: string; invalidTypeMessage?: string };
}) {
  return (issue: z.core.$ZodRawIssue) => {
    const invalidUnionMessage = messages?.invalidUnionMessage;
    const invalidTypeMessage = messages?.invalidTypeMessage;

    switch (issue.code) {
      case 'invalid_union':
        return invalidUnionMessage || 'Please upload a valid file';
      case 'invalid_type':
        return invalidTypeMessage || 'Please upload a valid file';
      default:
        return issue.message ?? 'An unknown error occurred';
    }
  };
}

// zod 4 replacement for the removed `required_error` / `invalid_type_error`
// params: a missing value gets `required`, a value of the wrong type gets
// `invalid`. An omitted message falls back to zod's default.
export function typeErrorMessages({
  required,
  invalid,
}: {
  required?: string;
  invalid?: string;
}) {
  return {
    error: (issue: z.core.$ZodRawIssue) =>
      issue.input === undefined ? required : invalid,
  };
}

export function wordsValidation(
  {
    min = 0,
    max = Infinity,
    value,
  }: { min: number; max: number; value: string },
  options?: {
    canBeEmpty?: boolean;
  },
): boolean {
  const { canBeEmpty = false } = options || { canBeEmpty: false };
  if (!value) return true;
  if (
    canBeEmpty &&
    (value.trim() === '' || value === undefined || value === null)
  ) {
    return true;
  }
  if (value.trim().split(/\s+/).length < min) return false;
  if (value.trim().split(/\s+/).length > max) return false;
  return true;
}
