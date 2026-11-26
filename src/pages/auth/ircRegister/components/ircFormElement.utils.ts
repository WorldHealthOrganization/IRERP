import { ZodError, ZodSchema } from 'zod';

export function validateField(
  validationSchema: ZodSchema<unknown> | undefined,
  value: unknown,
): ZodError | null {
  if (validationSchema) {
    const parsed = validationSchema.safeParse(value);
    if (!parsed.success) return parsed.error;
    else return null;
  }
  return null;
}
