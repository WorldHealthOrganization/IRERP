import type { FormErrors } from '@mantine/form';
import type { z } from 'zod';

// Replaces the zodResolver from @mantine/form, which reads ZodError.errors
// (removed in zod 4). Same output: one message per dotted field path, with
// later issues for the same path overwriting earlier ones. T is taken from the
// form, since form values (e.g. `null` before a date is picked) often differ
// from the schema's output type.
export function zodResolver<T>(schema: z.ZodType) {
  return (values: T): FormErrors => {
    const parsed = schema.safeParse(values);
    if (parsed.success) return {};

    const results: FormErrors = {};
    parsed.error.issues.forEach((issue) => {
      results[issue.path.map(String).join('.')] = issue.message;
    });
    return results;
  };
}
