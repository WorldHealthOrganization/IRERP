import {
  Badge,
  BadgeProps,
  Button,
  ButtonProps,
  Grid,
  Group,
  Stack,
  Text,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { diffArrays } from 'diff';
import { useMemo } from 'react';
import ViewBase, { ViewBaseProps } from './components/ViewBase';

interface DiffValue {
  added: boolean;
  removed: boolean;
  count: number;
  value: string[];
}

interface FlatDiffValue {
  value: string;
  added: boolean;
  removed: boolean;
}

export interface MultiBadgeViewProps extends BadgeProps {
  value: string[];
  label: React.ReactNode;
  spoiler?: {
    limit?: number;
    showLabel?: string;
    hideLabel?: string;
  } & ButtonProps;
  containerProps?: Omit<ViewBaseProps, 'label'>;
  diffState?: boolean;
  oldValue?: string[];
}

export default function MultiBadgeView({
  value = [],
  oldValue,
  label,
  spoiler,
  containerProps,
  diffState = false,
  ...rest
}: MultiBadgeViewProps) {
  const { all, latest, old, noChange } = useMemo(() => {
    const diff = diffArrays(oldValue || [], value || []);
    const noChange = diff.length === 1 && !diff[0].added && !diff[0].removed;
    const allValues = diff.reduce((acc: FlatDiffValue[], curr: DiffValue) => {
      const values = curr.value.map((v) => ({
        added: curr.added,
        removed: curr.removed,
        value: v,
      }));
      return [...acc, ...values];
    }, []);

    return {
      all: allValues,
      latest: allValues.filter((v) => !v.removed),
      old: allValues.filter((v) => !v.added),
      noChange,
    };
  }, [value, oldValue]);

  return (
    <ViewBase label={label} {...containerProps}>
      {diffState ? (
        noChange ? (
          <Stack bg="blue.0" p="sm">
            <Text fz="xs" fw={500} c="blue.9" mb="xs">
              Unchanged
            </Text>
            <Badges values={all} spoiler={spoiler} {...rest} />
          </Stack>
        ) : (
          <Grid>
            <Grid.Col span={6} bg="red.0" p="sm">
              <Text fz="xs" fw={500} c="red.9" mb="xs">
                Previous Version
              </Text>
              <Badges values={old} spoiler={spoiler} diff={true} {...rest} />
            </Grid.Col>
            <Grid.Col span={6} bg="green.0" p="sm">
              <Text fz="xs" fw={500} c="green.9" mb="xs">
                Latest Version
              </Text>
              <Badges values={latest} spoiler={spoiler} diff={true} {...rest} />
            </Grid.Col>
          </Grid>
        )
      ) : (
        <Stack>
          <Badges values={latest} spoiler={spoiler} {...rest} />
        </Stack>
      )}
    </ViewBase>
  );
}

function Badges({
  values,
  spoiler,
  diff = false,
  ...rest
}: BadgeProps & {
  values: FlatDiffValue[];
  diff?: boolean;
  spoiler?: {
    limit?: number;
    showLabel?: string;
    hideLabel?: string;
  } & ButtonProps;
}) {
  const {
    variant = 'subtle',
    size = 'xs',
    limit = 5,
    showLabel = 'Show more',
    hideLabel = 'Show less',
    ...restSpoiler
  } = spoiler || {};

  const [opened, { toggle }] = useDisclosure(false);

  const limitedValues = useMemo(() => {
    const lv = values.map((i) => ({
      ...i,
      value: normalizeSnakeCase(i.value),
    }));

    if (!opened) return lv.slice(0, limit || 5);
    return lv;
  }, [limit, opened, values]);

  if (values.length === 0) return <BadgeItem {...rest} />;
  return (
    <Group gap="xs" wrap="wrap">
      {values.length > 0 ? (
        limitedValues.map((v: FlatDiffValue, i) => (
          <BadgeItem key={i} value={v} diff={diff} />
        ))
      ) : (
        <BadgeItem {...rest} />
      )}

      {values.length > limit && (
        <Button variant={variant} size={size} {...restSpoiler} onClick={toggle}>
          {opened ? hideLabel : showLabel}
        </Button>
      )}
    </Group>
  );
}

function BadgeItem({
  value,
  diff = false,
  ...rest
}: BadgeProps & { value?: FlatDiffValue; diff?: boolean }) {
  const options = useMemo(() => {
    const baseOptions = {
      fz: 'caption_m',
      fw: 500,
      c: 'blue.10',
      bg: 'blue.1',
      tt: 'none' as const,
      ...rest,
    };
    if (value?.added && diff) {
      return {
        ...baseOptions,
        bg: 'green.1',
      };
    }
    if (value?.removed && diff) {
      return {
        ...baseOptions,
        bg: 'red.1',
        style: { textDecoration: 'line-through' },
      };
    }
    return baseOptions;
  }, [value, rest]);
  return <Badge {...options}>{value ? value.value : 'none'}</Badge>;
}
