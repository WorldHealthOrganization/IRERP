import downloadAuthFile from '@libs/downloadAuthFile';
import { ActionIcon, Box, Group, Text, rem } from '@mantine/core';
import { IconEye, IconX } from '@tabler/icons-react';
import { isEmptyArray } from '@utils/array.utils';
import { UploadResponse } from '@utils/uploadFile';

interface FilePreviewProps {
  currentValue?: UploadResponse[] | null | undefined;
  fieldValue: UploadResponse[] | null | undefined;
  onChange?: (...args: unknown[]) => void;
  setCurrentValue?: React.Dispatch<
    React.SetStateAction<UploadResponse | UploadResponse[]>
  >;
}

export default function BrowseFilePreview({
  onChange,
  fieldValue,
}: FilePreviewProps) {
  if (isEmptyArray(fieldValue)) return;

  const handleRemove = (indexToRemove: number) => {
    const newFiles = fieldValue?.filter((v, i) => !(i === indexToRemove));
    onChange?.(newFiles);
  };

  return (
    <>
      {fieldValue?.map((v, i) => (
        <Group
          key={i}
          w="100%"
          wrap="nowrap"
          gap={0}
          h={rem(40)}
          bg="white"
          className="border border-[--mantine-color-gray-2] rounded-[--mantine-radius-lg] overflow-hidden"
        >
          <Box px="md" flex={1} className="flex items-center overflow-hidden">
            <Text fz="caption_l" fw={400} c="black" truncate>
              {v?.title}
            </Text>
          </Box>

          <ActionIcon
            onClick={() => downloadAuthFile(v.file)}
            variant="default"
            aria-label={`Preview ${v.title}`}
            title="Preview"
            h="100%"
            w={rem(40)}
            className="border-l rounded-none border-gray-200"
          >
            <IconEye size={16} color="gray" stroke={2} />
          </ActionIcon>
          <ActionIcon
            onClick={() => handleRemove(i)}
            variant="default"
            h="100%"
            w={rem(40)}
            className="border-l rounded-none border-gray-200"
          >
            <IconX size={16} color="gray" stroke={2} />
          </ActionIcon>
        </Group>
      ))}
    </>
  );
}
