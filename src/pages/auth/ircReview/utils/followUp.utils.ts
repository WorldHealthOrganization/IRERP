import { TFollowUps } from '@/validations/followup.validation';
import { MantineTheme } from '@mantine/core';

export function getFollowUpFieldsColor(
  followup: TFollowUps | undefined,
  isSuperAdmin: boolean,
  options?: {
    disabled?: boolean;
    theme?: MantineTheme;
  },
) {
  const orangeBg = options?.theme?.colors?.orange[1] || 'orange.1';
  const orangeBorder = options?.theme?.colors?.orange[4] || 'orange.4';
  const blueBg = options?.theme?.colors?.blue[1] || 'blue.1';
  const blueBorder = options?.theme?.colors?.blue[7] || 'blue.7';

  if (!followup || options?.disabled) return { bg: '', border: '' };

  const colors = isSuperAdmin
    ? {
        bg: followup?.submitted
          ? ['pending', 'fixed'].includes(followup?.status) && orangeBg
          : ['resolved', 'fixed'].includes(followup?.status as string)
            ? blueBg
            : orangeBg,
        border: followup?.submitted
          ? ['pending', 'fixed'].includes(followup?.status) && orangeBorder
          : ['resolved', 'fixed'].includes(followup?.status as string)
            ? blueBorder
            : orangeBorder,
      }
    : {
        bg:
          followup?.submitted && followup?.status !== 'resolved'
            ? orangeBg
            : '',
        border:
          followup?.submitted && followup?.status !== 'resolved'
            ? orangeBorder
            : '',
      };

  return colors;
}
