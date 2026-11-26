import { COLORS } from '@configs/theme/COLORS';
import { Button } from '@mantine/core';

export const BUTTON = Button.extend({
  defaultProps: {
    size: 'md',
    color: COLORS.gray?.[13] || '#14151a',
    radius: 'xl',
  },
});
