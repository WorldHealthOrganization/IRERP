import { Input, InputBase, InputWrapper } from '@mantine/core';

const INPUT = Input.extend({
  defaultProps: {
    size: 'md',
  },
  styles(theme) {
    return {
      input: {
        borderRadius: theme.radius.md,
      },
    };
  },
});
const INPUTWRAPPER = InputWrapper.extend({
  styles(theme) {
    return {
      label: {
        fontSize: theme.fontSizes.caption_l,
        marginBottom: theme.spacing.xs,
      },
      description: {
        fontSize: theme.fontSizes.caption_m,
      },
    };
  },
});

const INPUTBASE = InputBase.extend({
  defaultProps: {
    size: 'md',
  },
  styles(theme) {
    return {
      input: {
        borderRadius: theme.radius.md,

        overflow: 'hidden',
      },
    };
  },
});

export default {
  INPUT,
  INPUTBASE,
  INPUTWRAPPER,
};
