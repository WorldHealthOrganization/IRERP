import downloadAuthFile from '@libs/downloadAuthFile';
import { ActionIcon, Card, Group, Text } from '@mantine/core';
import { DropzoneProps } from '@mantine/dropzone';
import { IconEye, IconFileDescription, IconX } from '@tabler/icons-react';
import { UploadResponse } from '@utils/uploadFile';

export default function FileCard({
  value,
  dropzoneProps,
  index,
  onRemove,
}: {
  value?: UploadResponse | null;
  dropzoneProps?: Omit<DropzoneProps, 'onDrop' | 'onReject'>;
  onChange?: (...args: unknown[]) => void;
  index: number;
  onRemove?: (index: number) => void;
}) {
  if (!value) return;
  return (
    <Card
      radius="md"
      shadow="sm"
      w="100%"
      classNames={{
        root: 'border-[var(--mantine-color-blue-4)] overflow-hidden',
      }}
      withBorder
      p="xs"
    >
      <Group
        p={0}
        m={0}
        variant="outline"
        color="blue"
        w="100%"
        justify="space-between"
        wrap="nowrap"
        style={{
          overflow: 'hidden',
        }}
      >
        <Group gap="xs" wrap="nowrap" style={{ flex: 1, minWidth: 0 }}>
          <IconFileDescription size={22} color="blue" />
          <Text
            fw={500}
            size="md"
            c="dimmed"
            flex={1}
            maw={490}
            miw={0}
            style={{
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              cursor: 'pointer',
            }}
            onClick={() => downloadAuthFile(value?.file as string)}
            title={value?.title}
          >
            {value?.title}
          </Text>
        </Group>
        <ActionIcon
          variant="subtle"
          aria-label={`Preview ${value.title}`}
          title="Preview"
          onClick={() => downloadAuthFile(value.file)}
        >
          <IconEye size={18} color="gray" />
        </ActionIcon>
        {!dropzoneProps?.disabled && (
          <ActionIcon
            unstyled
            disabled={dropzoneProps?.disabled}
            onClick={() => onRemove?.(index)}
          >
            <IconX size={18} fontWeight={600} color="gray" />
          </ActionIcon>
        )}
      </Group>
    </Card>
  );
}
