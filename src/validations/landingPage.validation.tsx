import { z } from 'zod';
import { fileUploadSchema } from './misc.validation';

export const landingPageSchema = z.object({
  id: z.number(),
  type: z.string(),
  title: z.string().optional(),
  description: z.string(),
  button_text: z.string().optional(),
  button_url: z.string().optional(),
  icon: z.string().optional(),
  numerology: z.number().optional(),
  image_url: z.union([z.array(fileUploadSchema), fileUploadSchema]),
});
export type LandingPage = z.infer<typeof landingPageSchema>;
