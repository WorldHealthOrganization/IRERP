import { z } from 'zod';

export const technicalExpertiseSchema = z.object({
  id: z.string(),
  name: z.string(),
  status: z.string().optional(),
  is_active: z.boolean(),
});

export const TechnicalExpertiseFormSchema = z.object({
  name: z.string(),
});

export type TechExpertiseForm = z.infer<typeof TechnicalExpertiseFormSchema>;
export type TechExpertise = z.infer<typeof technicalExpertiseSchema>;
