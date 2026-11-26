import noDataImage from '@/assets/no-data.svg';
import { Image, rem, Stack, Text } from '@mantine/core';
import { ReactNode } from 'react';

export default function EmptyState({
  title,
  description,
}: {
  title: ReactNode;
  description?: ReactNode;
}) {
  return (
    <Stack align="center" gap={rem(4)} py="md" data-testid="empty-state">
      <Image src={noDataImage} alt="" h={64} w={64} fit="contain" />
      <Text fz="body_s" fw={500} ta="center">
        {title}
      </Text>
      {description && (
        <Text fz="caption_l" c="dimmed" ta="center">
          {description}
        </Text>
      )}
    </Stack>
  );
}
