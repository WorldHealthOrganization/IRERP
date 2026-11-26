import {
  Alert,
  Container,
  Fieldset,
  FileInput,
  MantineThemeComponents,
  Modal,
  MultiSelect,
  rem,
  SegmentedControl,
  Stepper,
  Switch,
  Tabs,
  Timeline,
} from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { IconCheck, IconCircleFilled, IconFile } from '@tabler/icons-react';
import { BUTTON } from './button';
import input from './input';

const CONTAINER_SIZES: Record<string, string> = {
  sm: rem(680),
  md: rem(880),
  lg: rem(1136),
  xl: rem(1288),
  xxl: rem(1440),
  xxxl: rem(1600),
};

export const COMPONENTS: MantineThemeComponents = {
  Button: BUTTON,
  // Inputs
  Input: input.INPUT,
  InputWrapper: input.INPUTWRAPPER,
  InputBase: input.INPUTBASE,

  SegmentedControl: SegmentedControl.extend({
    defaultProps: {
      size: 'md',
    },
    styles(theme) {
      return {
        root: {
          padding: 0,
          border: '1px solid var(--mantine-color-gray-4)',
          borderRadius: theme.radius.md,
          backgroundColor: theme.colors.gray[0],
        },
        indicator: {
          borderRadius: theme.radius.md,
        },
      };
    },
  }),
  Switch: Switch.extend({
    defaultProps: {
      color: 'var(--mantine-color-green-6)',
    },
  }),
  DateInput: DateInput.extend({
    defaultProps: {
      size: 'md',
    },
  }),
  FileInput: FileInput.extend({
    defaultProps: {
      size: 'xs',
      variant: 'filled',
      leftSection: <IconFile size={14} color="var(--mantine-color-dark-9)" />,
    },
    styles(theme) {
      return {
        input: {
          borderRadius: theme.radius.md,
          backgroundColor: 'theme.colors.gray[2]',
        },
        placeholder: {
          color: theme.colors.dark[9],
        },
      };
    },
  }),
  MultiSelect: MultiSelect.extend({
    defaultProps: {
      size: 'md',
    },
    classNames: {
      pill: 'bg-[--mantine-color-blue-1] text-[--mantine-color-blue-10]',
      inputField: 'block',
      pillsList: '!flex-row',
    },
  }),

  // Layouts
  Container: Container.extend({
    vars: (_, { size, fluid }) => ({
      root: {
        '--container-size': fluid
          ? '100%'
          : size !== undefined && size in CONTAINER_SIZES
            ? CONTAINER_SIZES[size]
            : rem(size),
      },
    }),
    defaultProps: {
      size: 'lg',
    },
  }),
  Fieldset: Fieldset.extend({
    defaultProps: {
      variant: 'unstyled',
    },
    styles() {
      return {
        legend: {
          fontSize: rem(16),
          fontWeight: 600,
        },
        root: {
          marginBottom: rem(24),
        },
      };
    },
  }),
  Tabs: Tabs.extend({
    defaultProps: {},
    classNames: {
      list: 'before:border-transparent ',
    },
  }),
  Alert: Alert.extend({
    defaultProps: {
      radius: 'md',
    },
    styles() {
      return {
        root: {
          border: '2px solid',
        },
      };
    },
  }),
  Stepper: Stepper.extend({
    defaultProps: {
      orientation: 'vertical',
      icon: <IconCircleFilled color="var(--mantine-color-gray-4)" size={14} />,
      progressIcon: <IconCircleFilled className="text-blue-600" size={14} />,
      completedIcon: <IconCheck size={14} stroke={3} />,
      size: 'sm',
    },
    classNames() {
      return {
        step: 'items-start min-h-14',
        stepIcon:
          'shadow-[var(--mantine-shadow-sm)] overflow-hidden data-[progress=true]:border-blue-600 data-[completed=true]:border-blue-700',
        stepCompletedIcon: 'bg-blue-700',
        stepBody:
          'flex flex-col items-center justify-center mt-[var(--mantine-spacing-sm)]',
        verticalSeparator: 'data-[active=true]:border-blue-700',
      };
    },
  }),

  Timeline: Timeline.extend({
    styles() {
      return {
        itemBullet: {
          background: 'var(--mantine-color-white)',
        },
        itemTitle: {
          color: 'var(--mantine-color-dimmed)',
          fontSize: 'var(--mantine-font-size-xs)',
          fontWeight: 'var(--mantine-font-weight-semibold)',
        },
      };
    },
  }),

  Modal: Modal.extend({
    styles() {
      return {
        content: {
          borderRadius: 'var(--mantine-radius-md)',
        },
      };
    },
  }),
};
