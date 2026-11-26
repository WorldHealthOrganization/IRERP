import { IOverallComment } from '@/interface/protocol.interface';
import { Card, Group, rem, Stack, Text, ThemeIcon } from '@mantine/core';
import { IconMessage2 } from '@tabler/icons-react';
import { ReactNode } from 'react';

export interface OverallCommentProps {
  title?: ReactNode;
  data: Pick<IOverallComment, 'comment_text'>;
  styleProps?: {
    containerProps?: Record<string, unknown>;
    titleProps?: Record<string, unknown>;
    dateBadgeProps?: Record<string, unknown>;
    commentProps?: Record<string, unknown>;
  };
}
export default function OverallComment({
  title,
  data,
  styleProps,
}: OverallCommentProps) {
  return (
    <Card
      bg="gray.0"
      shadow="none"
      radius="lg"
      p={rem(16)}
      style={{ borderLeft: `${rem(3)} solid var(--mantine-color-gray-4)` }}
      {...styleProps?.containerProps}
    >
      <Stack gap="sm">
        <Group gap={rem(8)}>
          <ThemeIcon variant="transparent" color="gray.6" size="sm">
            <IconMessage2 size={18} />
          </ThemeIcon>
          <Text fz="caption_l" fw={500} {...styleProps?.titleProps}>
            {title ?? 'Overall Comment'}
          </Text>
        </Group>

        <Card bg="white" w="full" radius="lg" p={rem(8)}>
          <Text
            fz="body_s"
            fw={400}
            c="dark.6"
            className="whitespace-pre-wrap break-words"
            {...styleProps?.commentProps}
          >
            {data?.comment_text ?? '-'}
          </Text>
        </Card>
      </Stack>
    </Card>
  );
}
