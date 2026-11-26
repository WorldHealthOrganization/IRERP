import z from 'zod';

export const alertSchema = z.object({
  action_params: z.object({
    action_title: z.string().optional(),
    id: z.number().optional(),
    route_key: z.string().optional(),
    step: z.string().optional(),
    type: z.string().optional(),
  }),
  date: z.date().optional(),
  message: z.string().optional(),
  title: z.string().optional(),
});
export type TAlertUser = z.infer<typeof alertSchema>;
export const protocolInsightSchema = z.object({
  approved_protocols: z.number().optional(),
  reviewed_protocols: z.number().optional(),
  submitted_protocols: z.number().optional(),
});
export type TInsight = z.infer<typeof protocolInsightSchema>;
