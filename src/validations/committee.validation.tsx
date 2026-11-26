import { z } from 'zod';
export const committeeSchema = z.object({
  id: z.string().optional(),
  name: z.string().optional(),
  committee_name: z.string().optional(),
  irc: z.string().optional(),
});

export type TCommittee = z.infer<typeof committeeSchema>;
