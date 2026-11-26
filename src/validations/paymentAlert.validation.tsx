import { z } from 'zod';

export const paymentAlertMessageSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, 'Message is required')
    .max(1000, 'Message must be at most 1000 characters'),
});

export type TPaymentAlertMessage = z.infer<typeof paymentAlertMessageSchema>;
