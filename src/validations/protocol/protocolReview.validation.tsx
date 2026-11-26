import { PROTOCOL_DECISION_TYPES } from '@/constants/protocols';
import z from 'zod';

export const protocolReviewFormSchema = (isProtocolUnderReview?: boolean) =>
  z.object({
    decision: z
      .nativeEnum(PROTOCOL_DECISION_TYPES)
      .optional()
      .nullable()
      .refine(
        (val) => {
          if (isProtocolUnderReview && !val) {
            return false;
          }
          return true;
        },
        {
          message: 'Protocol decision is required',
        },
      ),
    overall_comment: z
      .string()
      .min(1, { message: 'Overall comment is required' }),
  });

export type TProtocolReviewForm = z.infer<
  ReturnType<typeof protocolReviewFormSchema>
>;
