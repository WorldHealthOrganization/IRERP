import { z } from 'zod';

export const validateRequired = (
  field: string | number | boolean | undefined,
  path: (string | number)[],
  message: string,
  ctx: z.RefinementCtx,
) => {
  if (!field) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: path,
      message,
    });
  }
};
