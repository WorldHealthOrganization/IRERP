import z from 'zod';

export const paymentVerificationSchema = z.object({
  status: z.string().min(1, { message: 'This field cannot be left empty!' }),
  remarks: z.string().min(1, { message: 'This field cannot be left empty!' }),
});

export type TPaymentVerification = z.infer<typeof paymentVerificationSchema>;
