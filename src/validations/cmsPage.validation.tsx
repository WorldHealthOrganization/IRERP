import { z } from 'zod';

export const cmsPageSchema = z.object({
  id: z.number().optional(),
  title: z.string().optional(),
  content: z.string().optional(),
  slug: z.string(),
  page_type: z.string().optional(),
  created_by_name: z.string().nullable().optional(),
  // created_at: z.date().optional(),
  updated_at: z.string().optional(),
});

export type TCmsPage = z.infer<typeof cmsPageSchema>;
