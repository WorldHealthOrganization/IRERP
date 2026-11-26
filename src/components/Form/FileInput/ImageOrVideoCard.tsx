import MediaPreviewAction from '@components/MediaPreviewAction';
import ProtectedImage from '@components/ProtectedImage';
import { ActionIcon, Card } from '@mantine/core';
import { DropzoneProps } from '@mantine/dropzone';
import { IconX } from '@tabler/icons-react';
import { UploadResponse } from '@utils/uploadFile';
import { getVideoMimeType, isVideo } from './utils/checkFileType';

export default function ImageOrVideoCard({
  value,
  options,
  dropzoneProps,
  index,
  onRemove,
}: {
  value?: UploadResponse | null;
  options?: { height?: string | number; width?: string | number };
  dropzoneProps?: Omit<DropzoneProps, 'onDrop' | 'onReject'>;
  index: number;
  onRemove?: (index: number) => void;
}) {
  if (!value) return <></>;

  return (
    <Card radius={'md'} key={index}>
      <Card.Section>
        <MediaPreviewAction
          src={value.file}
          fileName={value.title}
          actionProps={{ left: 6, right: 'auto' }}
        >
          {isVideo(value?.file as string) ? (
            <ProtectedImage
              type="video"
              controls
              style={{
                height: options?.height ?? 200,
                width: options?.width ?? 200,
                objectFit: 'cover',
              }}
              src={value?.file}
              accept={getVideoMimeType(value.file)}
            />
          ) : (
            <ProtectedImage
              src={value?.file}
              alt={value?.title}
              h={options?.height ?? 200}
              w={options?.width ?? 200}
            />
          )}
        </MediaPreviewAction>

        {!dropzoneProps?.disabled && (
          <ActionIcon
            variant="light"
            color="gray"
            size="sm"
            bg={'white'}
            pos={'absolute'}
            top={6}
            right={6}
            disabled={dropzoneProps?.disabled}
            title="Remove"
            aria-label={`Remove ${value.title}`}
            onClick={() => onRemove?.(index)}
          >
            <IconX size={16} />
          </ActionIcon>
        )}
      </Card.Section>
    </Card>
  );
}
