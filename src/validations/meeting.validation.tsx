import z from 'zod';
import { typeErrorMessages } from '@utils/validation.utils';
import { IDSchema } from './misc.validation';

export const meetingGuestSchema = z.object({
  // `email()` alone reports a format error for an empty value, and the zod
  // resolver keeps the last issue per field, so the empty case is handled
  // explicitly here to be able to report it as a required field.
  email: z
    .string(
      typeErrorMessages({
        required: 'Email is required',
        invalid: 'Email is required',
      }),
    )
    .superRefine((email, ctx) => {
      if (!email?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Email is required',
        });
        return;
      }

      if (!z.string().email().safeParse(email).success) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Invalid email address',
        });
      }
    }),
  name: z.string().min(1, 'Name is required'),
  phone: z.string().min(1, 'Phone number is required'),
  profile: z.string().optional().nullable(),
  is_external: z.boolean().optional(),
  role: z.string().optional(),
});

const commonEventFieldsSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(1, 'Title is required').max(255, {
    message: 'Ensure this field has no more than 255 characters.',
  }),
  meeting_date: z.string().min(1, 'Date is required'),
  event_type: z.enum(['in_person', 'virtual', 'hybrid'], {
    error: 'Event type is required',
  }),
  location: z
    .string()
    .max(255, {
      message: 'Ensure this field has no more than 255 characters.',
    })
    .optional(),
  location_link: z.string().optional().nullable(),
  team_guests: z
    .array(
      z.object({
        id: z.number(),
        email: z.string().email(),
        role: z.string(),
        profile: z.number(),
      }),
    )
    .optional(),
  agenda: z.string().min(1, 'Agenda is required'),
  guests: z.array(meetingGuestSchema),

  protocols: z.array(IDSchema).optional(),
  irc: z.string().min(1, 'IRC is required'),
});

export const meetingFormSchema = commonEventFieldsSchema
  .extend({
    meeting_time: z.string().min(1, 'Meeting time is required'),
    // The agenda is drafted from the template after the meeting is saved
    agenda: z.string().optional(),
  })
  .superRefine((val, ctx) => {
    if (!val.protocols || val.protocols.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['protocols'],
        message:
          'At least one protocol is required for Full Board Review Meeting.',
      });
    }

    if (val.event_type === 'in_person' && !val.location) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['location'],
        message: 'Location is required for in-person meetings.',
      });
    }

    if (val.event_type === 'virtual' && !val.location_link) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['location_link'],
        message: 'Meeting link is required for virtual meetings.',
      });
    }

    if (val.event_type === 'hybrid') {
      if (!val.location && !val.location_link) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['location'],
          message:
            'Either location or meeting link is required for hybrid meetings.',
        });
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['location_link'],
          message:
            'Either location or meeting link is required for hybrid meetings.',
        });
      }
    }

    if (['hybrid', 'virtual'].includes(val.event_type) && !!val.location_link) {
      const isUrlValid = z.string().url().safeParse(val.location_link).success;
      if (!isUrlValid) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['location_link'],
          message: 'Please provide a valid URL for the meeting link.',
        });
      }
    }
  });

export const monitoringFormSchema = commonEventFieldsSchema
  .extend({
    team_guests: z
      .array(
        z.object({
          id: z.number(),
          email: z.string(),
          role: z.string(),
          profile: z.number(),
        }),
      )
      .optional(),
  })
  .superRefine((val, ctx) => {
    if (!val.protocols || val.protocols.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['protocols'],
        message: 'At least one protocol is required for Monitoring Visit.',
      });
    }
  });

export const ProtocolEventDetailsFormSchema = z.object({
  protocols: z.array(
    z.object({
      protocol: z.number(),
      meeting_decision: z
        .string()
        .nullable()
        .refine((val) => val !== null && val.trim() !== '', {
          message: 'This field cannot be left empty!',
        }),
    }),
  ),
});

// The board's decision on each protocol (the minutes are generated from it)
export const meetingDetailsFormSchema = z.object({
  protocols: z.array(
    z.object({
      protocol: z.number(),
      decision: z
        .string(typeErrorMessages({ invalid: 'Select the decision' }))
        .min(1, 'Select the decision'),
      technical_issues: z.string().nullable().optional(),
      ethical_issues: z.string().nullable().optional(),
      informed_consent_issues: z.string().nullable().optional(),
      meeting_decision: z.string().nullable().optional(),
    }),
  ),
});

export const monitoringVisitDetailsFormSchema =
  ProtocolEventDetailsFormSchema.extend({});
