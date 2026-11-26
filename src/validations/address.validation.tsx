import { z } from 'zod';

export const countrySchema = z.object({
  id: z.string(),
  name: z.string(),
  code: z.string(),
  nationality: z.string(),
});

export const stateSchema = z.object({
  id: z.string(),
  name: z.string(),
  country: z.string(),
});

export const citySchema = z.object({
  id: z.string(),
  name: z.string(),
  code: z.string(),
  state: z.string(),
});

export type Country = z.infer<typeof countrySchema>;
export type State = z.infer<typeof stateSchema>;
export type City = z.infer<typeof citySchema>;
