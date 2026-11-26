import { handleInvalidUnionErrors } from '@utils/validation.utils';
import { z } from 'zod';
import { fileUploadSchema } from './misc.validation';

export const ircDeclineSchema = z.object({
  remarks: z.string().min(1, 'Decline reason is required'),
  media: z.union([z.array(z.unknown()), fileUploadSchema], {
    error: handleInvalidUnionErrors({
      messages: {
        invalidUnionMessage: 'Please select a valid media format',
        invalidTypeMessage: 'Invalid media type',
      },
    }),
  }),
});

export type TIrcDecline = z.infer<typeof ircDeclineSchema>;

export const ircRejectSchema = z.object({
  profile_image: z.string().optional(),
  rejected_by_name: z.string().optional(),
  created_at: z.date().optional(),
  remarks: z.string().optional(),
  status: z.string().optional(),
});
export type TIrcReject = z.infer<typeof ircRejectSchema>;
