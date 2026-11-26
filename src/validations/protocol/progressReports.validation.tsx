import z from 'zod';
import { fileUploadSchema, IDSchema } from '../misc.validation';

export const progressReportSchema = () =>
  z.object({
    description: z
      .string()
      .min(1, { message: 'Progress Report description is required.' }),
    progress_report: z.union([z.array(fileUploadSchema), z.array(IDSchema)]),
  });

export type TProgressReportForm = z.infer<
  ReturnType<typeof progressReportSchema>
>;
