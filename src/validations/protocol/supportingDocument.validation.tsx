import { isNotEmptyArray } from '@utils/array.utils';
import { handleInvalidUnionErrors } from '@utils/validation.utils';
import { z } from 'zod';
import { fileUploadSchema, IDSchema } from '../misc.validation';

export const supportingDocumentSchema = z.object({
  protocol: IDSchema.optional(),
  other_protocols: z.array(fileUploadSchema).optional(),
  additional_documents: z
    .array(
      z.object({
        files: z
          .union([z.array(fileUploadSchema), z.array(IDSchema)], {
            error: handleInvalidUnionErrors({
              messages: {
                invalidUnionMessage: 'Please select a valid document format',
                invalidTypeMessage: 'Invalid document type',
              },
            }),
          })
          .refine((val) => Array.isArray(val) && isNotEmptyArray(val), {
            message: 'Please upload document.',
          }),
        title: z
          .string()
          .min(1, { message: 'Please enter document title' })
          .max(255, {
            message: 'Title should not exceed 255 characters',
          }),
      }),
    )
    .optional(),
  documents: z.array(
    z.object({
      type: z.string(),
      not_applicable: z.boolean(),
      key: z.string().optional().nullable(),
      files: z.union([z.array(fileUploadSchema), z.array(IDSchema)], {
        error: handleInvalidUnionErrors({
          messages: {
            invalidUnionMessage: 'Please select a valid document format',
            invalidTypeMessage: 'Invalid document type',
          },
        }),
      }),
      description: z.string(),
    }),
  ),
});
