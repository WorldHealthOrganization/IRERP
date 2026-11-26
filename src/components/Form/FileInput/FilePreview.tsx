import { Flex, Stack } from '@mantine/core';
import { DropzoneProps } from '@mantine/dropzone';
import { isEmptyArray } from '@utils/array.utils';
import { UploadResponse } from '@utils/uploadFile';
import FileCard from './FileCard';
import ImageOrVideoCard from './ImageOrVideoCard';
import { isImage, isVideo } from './utils/checkFileType';

export default function FilePreview({
  values,
  options,
  dropzoneProps,
  onChange,
}: {
  values?: UploadResponse[] | null;
  options?: { height?: string | number; width?: string | number };
  dropzoneProps?: Omit<DropzoneProps, 'onDrop' | 'onReject'>;
  onChange?: (...args: unknown[]) => void;
}) {
  if (isEmptyArray(values)) return <></>;

  const handleRemove = (indexToRemove: number) => {
    if (isEmptyArray(values)) return;
    const newFiles = values?.filter((_, i) => i !== indexToRemove);
    onChange?.(newFiles);
  };

  const mediaFiles = values?.filter(
    (v) => isImage(v.file as string) || isVideo(v.file as string),
  );

  const documentFiles = values?.filter(
    (v) => !isImage(v.file as string) && !isVideo(v.file as string),
  );

  return (
    <Stack gap="xs" w="100%">
      {!!mediaFiles?.length && (
        <Flex direction="row" gap="xs" wrap="wrap">
          {mediaFiles.map((v, i) => (
            <ImageOrVideoCard
              key={i}
              index={i}
              onRemove={handleRemove}
              value={v as UploadResponse}
              options={options}
              dropzoneProps={dropzoneProps}
            />
          ))}
        </Flex>
      )}

      {!!documentFiles?.length && (
        <Flex
          direction="row"
          gap="xs"
          wrap="wrap"
          w="100%"
          // !Might needed this later
          // w={
          //   values?.length === 1 &&
          //   !isImage(values[0]?.file as string) &&
          //   !isVideo(values[0]?.file as string)
          //     ? '100%'
          //     : 'fit-content'
          // }
        >
          {documentFiles.map((v, i) => (
            <FileCard
              key={i}
              index={i}
              onRemove={handleRemove}
              value={v as UploadResponse}
              dropzoneProps={dropzoneProps}
            />
          ))}
        </Flex>
      )}
    </Stack>
  );
}
