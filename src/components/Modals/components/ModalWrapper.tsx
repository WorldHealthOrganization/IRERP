import {
  ActionIcon,
  Box,
  Flex,
  rem,
  Stack,
  Text,
  useMantineTheme,
} from '@mantine/core';
import { IconX } from '@tabler/icons-react';
import { ReactNode } from 'react';

export interface ModalContext {
  context: { closeModal: (id: string) => void };
  id: string;
}

export interface ModalInnerProps {
  url: string;
  id: string;
  title: ReactNode | string;
  type?: string;
  desc: ReactNode | string;
  successMessage?: ReactNode | string;
}

interface ModalWrapperProps extends ModalContext {
  title: ReactNode | string;
  desc: ReactNode | string;
  subDesc?: ReactNode | string;
  children: ReactNode;
}

export const ModalWrapper = ({
  id,
  title,
  desc,
  context,
  subDesc,
  children,
}: ModalWrapperProps) => {
  const theme = useMantineTheme();

  return (
    <Box py="md">
      <Flex justify="space-between" align="flex-start">
        <Stack gap={rem(8)} mb={rem(8)}>
          <Text fz="body_m" fw={500}>
            {title}
          </Text>
        </Stack>

        <ActionIcon
          variant="subtle"
          classNames={{ root: 'border-[var(--mantine-color-gray-4)]' }}
          c="gray.6"
          onClick={() => context.closeModal(id)}
          bg="gray.0"
          aria-label="Close modal"
          radius={theme.radius.xxl}
          style={{ border: 'none' }}
        >
          <IconX size={16} stroke={2} />
        </ActionIcon>
      </Flex>

      <Text fz="caption_l" c="dimmed" mb={rem(24)}>
        {desc}
      </Text>
      <Text fz="caption_l" c="dimmed" mb={rem(24)}>
        {subDesc}
      </Text>

      {children}
    </Box>
  );
};
