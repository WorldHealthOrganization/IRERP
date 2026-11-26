import downloadAuthFile from '@libs/downloadAuthFile';
import { ActionIcon, ActionIconProps, Box } from '@mantine/core';
import { IconEye } from '@tabler/icons-react';

interface MediaPreviewActionProps {
  children: React.ReactNode;
  fileName?: string;
  src: string;
  actionProps?: ActionIconProps;
}

export default function MediaPreviewAction({
  children,
  fileName,
  src,
  actionProps,
}: MediaPreviewActionProps) {
  return (
    <Box pos="relative" w="fit-content">
      {children}
      <ActionIcon
        variant="light"
        color="gray"
        bg="white"
        pos="absolute"
        top={6}
        right={6}
        title="Preview"
        aria-label={`Preview ${fileName || 'file'}`}
        onClick={() => downloadAuthFile(src, 'preview', fileName)}
        {...actionProps}
      >
        <IconEye size={16} />
      </ActionIcon>
    </Box>
  );
}
