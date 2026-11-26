import { t } from '@utils/translation';
import { z } from 'zod';
export const loginSchema = z.object({
  email: z
    .string()
    .email(t('login.validations.emailRequired'))
    .min(1, t('login.validations.emailRequired'))
    .refine(
      (value) => {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      },
      {
        message: t('login.validations.emailInvalid'),
      },
    ),
  password: z.string(),
});

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .email(t('forgotPassword.emailInvalid'))
    .min(1, t('login.validations.emailRequired')),
});

const passwordValidation = z
  .string({ message: t('user.validations.password') })
  .min(8, { message: t('user.validations.password') })
  .max(20, { message: t('user.validations.password') })
  .superRefine((data, ctx) => {
    // Check for alphanumeric characters
    if (!/^(?=.*[a-zA-Z])(?=.*[0-9])/.test(data)) {
      return ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: t('user.validations.password'),
      });
    }

    // Check for at least one special character
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(data)) {
      return ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: t('user.validations.password'),
      });
    }

    // Check for at least one capital letter
    if (!/[A-Z]/.test(data)) {
      return ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: t('user.validations.password'),
      });
    }
  });

export const setNewPasswordSchema = (type: 'reset' | 'change') =>
  z
    .object({
      old_password: z.string().optional().nullable(),
      newPassword: passwordValidation,
      confirmPassword: z.string().min(1, 'Confirm password is required'),
    })
    .superRefine(({ newPassword, confirmPassword, old_password }, ctx) => {
      if (type === 'change' && !old_password) {
        ctx.addIssue({
          path: ['old_password'],
          code: z.ZodIssueCode.custom,
          message: 'Current password is required.',
        });
      }

      if (newPassword !== confirmPassword) {
        ctx.addIssue({
          path: ['confirmPassword'],
          code: z.ZodIssueCode.custom,
          message: t('user.validations.password_mismatch'),
        });
      }
    });

export const changePasswordSchema = z
  .object({
    old_password: z.string().min(1, 'Current password is required'),
    newPassword: passwordValidation,
    confirmPassword: z.string().min(1, 'Confirm password is required'),
  })
  .superRefine(({ old_password, newPassword, confirmPassword }, ctx) => {
    if (newPassword !== confirmPassword) {
      ctx.addIssue({
        path: ['confirmPassword'],
        code: z.ZodIssueCode.custom,
        message: t('user.validations.password_mismatch'),
      });
    }
    if (old_password && newPassword && old_password === newPassword) {
      ctx.addIssue({
        path: ['newPassword'],
        code: z.ZodIssueCode.custom,
        message: 'New password must be different from current password',
      });
    }
  });

export const verifyUserSchema = z.object({
  token: z.string(),
});

export type TLoginResponse =
  | {
      access: string;
      refresh: string;
      active_role: string;
    }
  | {
      token: string;
      expires_at: string;
      otp_enabled: string;
    };

export type TForgotPasswordResponse = {
  message: string;
};

export type TSetNewPasswordResponse = {
  access: string;
  refresh: string;
};

export type TLogout = {
  [key: string]: string;
};

export type TSetNewPassword = z.infer<ReturnType<typeof setNewPasswordSchema>>;
export type TChangePassword = z.infer<typeof changePasswordSchema>;
export type TForgotPassword = z.infer<typeof forgotPasswordSchema>;
export type TLogin = z.infer<typeof loginSchema>;
export type TVerifyUser = z.infer<typeof verifyUserSchema>;
