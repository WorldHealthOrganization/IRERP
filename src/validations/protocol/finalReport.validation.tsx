import z from 'zod';
import { fileUploadSchema, IDSchema } from '../misc.validation';

export const finalReportFormSchema = () =>
  z.object({
    protocol: IDSchema.optional(),
    action_title: z
      .string()
      .min(1, { message: 'Final Report title is required.' }),
    action_details: z
      .string()
      .min(1, { message: 'Final Report description is required.' }),
    related_files: z.union([z.array(fileUploadSchema), z.array(IDSchema)]),
  });

export type TFinalReport = z.infer<ReturnType<typeof finalReportFormSchema>>;
