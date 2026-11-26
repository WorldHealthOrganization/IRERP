import z from 'zod';

export const contactFormSchema = z.object({
  name: z.string().min(1, { message: 'This field cannot be left empty!' }),
  email: z
    .string()
    .min(1, { message: 'This field cannot be left empty!' })
    .email({ message: 'Please enter a valid email address!' }),
  subject: z.string().optional(),
  send_message: z.string().optional(),
});

export type contactForm = z.infer<typeof contactFormSchema>;
