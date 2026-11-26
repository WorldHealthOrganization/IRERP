import { z } from 'zod';
import { IDSchema } from '../misc.validation';

export const protocolRoutingSummarySchema = z.object({
  protocol: IDSchema,
  assigned_irc: z
    .string({ message: 'Assigned IRC is required' })
    .min(1, { message: 'Assigned IRC is required' }),
  confirm_ethical_compliance: z.boolean().default(false),
  submission_note: z.string().optional().nullable(),
});
