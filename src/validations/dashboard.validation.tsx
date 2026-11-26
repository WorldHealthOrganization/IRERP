import { z } from 'zod';

export type TDashboard = {
  id?: number;
  compliance?: boolean;
  is_admin?: boolean;
  membership_resigned?: boolean;
  has_renewal_files?: boolean;
  name?: string;
  role?: string;
  renewal_stage: string;
  under_renewal: string | boolean;
  renewal_warning: boolean;
  renewal_deadline?: number;
  upcoming_physical_visit?: {
    id?: number;
    created_by_name?: string;
    description?: string;
    irc_name?: string;
    status?: string;
    scheduled_date?: Date;
    updated_at?: Date;
    created_at?: Date;
  };
};
export type TSuperPostApproval = {
  post_approval_reviews: [
    {
      id: number;
      name: string;
      value: number;
      color: string;
    },
  ];
  total_approved: number;
  total_protocols: number;
  total_rejected: number;
  total_suspended: number;
  total_withdrawn: number;
  total_terminated: number;
  total_under_review: number;
};
export type TAlert = {
  action_params?: {
    protocol_id?: number;
    action_title?: string;
  };
  date?: Date;
  message?: string;
  title?: string;
};
export type TProtocolInsight = {
  approved_protocols: number;
  reviewed_protocols: number;
  submitted_protocols: number;
};
export const superAdminPostApprovalSchema = z.object({
  post_approval_reviews: z.array(
    z.object({
      id: z.number().optional(),
      name: z.string().optional(),
      value: z.number().optional(),
      color: z.string().optional(),
    }),
  ),
  total_approved: z.number().optional(),
  total_protocols: z.number().optional(),
  total_rejected: z.number().optional(),
  total_suspended: z.number().optional(),
  total_withdrawn: z.number().optional(),
  total_terminated: z.number().optional(),
  total_under_review: z.number().optional(),
});

export const superAdminDashboardSchema = z.object({
  compliance: z.object({
    active: z.number().optional(),
    pending_approval: z.number().optional(),
    total_non_compliant: z.number().optional(),
  }),
  irc: z.object({
    new: z.number().optional(),
    onboarding: z.number().optional(),
    renewal: z.number().optional(),
    total: z.number().optional(),
  }),
  members: z.object({
    new: z.number().optional(),
    total: z.number().optional(),
  }),

  physical_visit: z.object({
    next_sheduled_physical_visit: z.array(
      z.object({
        id: z.number().optional(),
        created_at: z.date().optional(),
        scheduled_date: z.date().optional(),
        created_by: z.string().optional(),
        updated_at: z.string().optional(),
        created_by_name: z.string().optional(),
        description: z.string().optional(),
        irc: z.string().optional(),
        status: z.string().optional(),
        irc_name: z.string().optional(),
      }),
    ),
  }),
});
export type TSuperAdminDashboard = z.infer<typeof superAdminDashboardSchema>;
// export type TDashboard = z.infer<typeof TDashboardSchema>;
export type TSuperUserPostApproval = z.infer<
  typeof superAdminPostApprovalSchema
>;
