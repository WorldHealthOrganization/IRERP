import downloadAuthFile from '@libs/downloadAuthFile';
import {
  Badge,
  BadgeProps,
  Grid,
  Group,
  rem,
  Stack,
  Text,
  ThemeIcon,
} from '@mantine/core';
import { useFieldHistoryContext } from '@pages/auth/protocolReview/contexts/fieldHistory';
import { IconFileInvoice } from '@tabler/icons-react';
import { sortObjectKeys } from '@utils/array.utils';
import { UploadResponse } from '@utils/uploadFile';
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
  value: UploadResponse;
  added: boolean;
  removed: boolean;
}

export interface FileViewProps extends BadgeProps {
  containerProps?: Omit<ViewBaseProps, 'label'>;
  label?: React.ReactNode;
  value: UploadResponse[];
  oldValue?: UploadResponse[];
}

export default function FileView({
  value,
  oldValue,
  label,
  containerProps,
  ...rest
}: FileViewProps) {
  const { showDiff } = useFieldHistoryContext();
  const { noChange, old, latest } = useMemo(() => {
    const sortedOldValue = oldValue ? sortObjectKeys(oldValue) : [];
    const sortedValue = value ? sortObjectKeys(value) : [];
    const oldFiles = sortedOldValue.map((f) => JSON.stringify(f));
    const newFiles = sortedValue.map((f) => JSON.stringify(f));
    const diff = diffArrays(oldFiles, newFiles);
    const noChange = diff.length === 1 && !diff[0].added && !diff[0].removed;
    const allValues = diff.reduce((acc: FlatDiffValue[], curr: DiffValue) => {
      const values = curr.value.map((v) => ({
        added: curr.added,
        removed: curr.removed,
        value: JSON.parse(v),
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
    <ViewBase {...containerProps} label={label}>
      {showDiff ? (
        noChange ? (
          <Stack bg="blue.0" p="sm">
            <Text fz="xs" fw={500} c="blue.9" mb="xs">
              Unchanged
            </Text>
            <Badges values={latest} {...rest} />
          </Stack>
        ) : (
          <Grid>
            <Grid.Col span={6} bg="red.0" p="sm">
              <Text fz="xs" fw={500} c="red.9" mb="xs">
                Previous Version
              </Text>
              <Badges values={old} diff={true} {...rest} />
            </Grid.Col>
            <Grid.Col span={6} bg="green.0" p="sm">
              <Text fz="xs" fw={500} c="green.9" mb="xs">
                Latest Version
              </Text>
              <Badges values={latest} diff={true} {...rest} />
            </Grid.Col>
          </Grid>
        )
      ) : (
        <Badges values={latest} {...rest} />
      )}
    </ViewBase>
  );
}

function Badges({
  values,
  diff = false,
  ...rest
}: { values: FlatDiffValue[]; diff?: boolean } & BadgeProps) {
  return (
    <Group gap="xs" wrap="wrap">
      {values.length
        ? values.map((file, i) => (
            <BadgeItem key={i} file={file} diff={diff} {...rest} />
          ))
        : '-'}
    </Group>
  );
}

function BadgeItem({
  file,
  diff = false,
  ...rest
}: BadgeProps & { file?: FlatDiffValue; diff?: boolean }) {
  const options = useMemo(() => {
    const baseOptions = {
      bg: 'white',
      color: 'gray',
      c: 'black',
      radius: rem(8),
      fw: 500,
      tt: 'none' as const,
      variant: 'default' as const,
      size: 'xl' as const,
      fz: 'caption_l' as const,
      ...rest,
    };
    if (file?.added && diff) {
      return {
        ...baseOptions,
        bg: 'green.1',
      };
    }
    if (file?.removed && diff) {
      return {
        ...baseOptions,
        bg: 'red.1',
        style: { textDecoration: 'line-through' },
      };
    }
    return baseOptions;
  }, [file, rest]);
  return (
    <Badge
      leftSection={
        <ThemeIcon variant="subtle" size={18} c="blue">
          <IconFileInvoice />
        </ThemeIcon>
      }
      classNames={{
        root: 'cursor-pointer shadow-sm border-[var(--mantine-color-gray-2)] border-[1px]',
      }}
      onClick={() => {
        if (!file?.removed) {
          downloadAuthFile(file?.value.file as string);
        }
      }}
      title={file?.removed ? undefined : 'Preview'}
      {...options}
      {...rest}
    >
      {file?.value.title}
    </Badge>
  );
}
