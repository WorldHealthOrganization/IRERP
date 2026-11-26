import { Avatar, Group, rem, Stack, Text } from '@mantine/core';

type MemberProfileBlockProps = {
  fullname: string;
  caption?: string;
  avatarSrc?: string | null;
};

export default function MemberProfileBlock({
  fullname,
  caption,
  avatarSrc,
}: MemberProfileBlockProps) {
  return (
    <Group gap="sm" align="center">
      <Avatar src={avatarSrc} alt={fullname} name={fullname} size={rem(48)} />
      <Stack gap={rem(0)}>
        <Text fw={600} fz="body_m" truncate maw={rem(200)}>
          {fullname}
        </Text>
        {caption && (
          <Text fz="caption_m" c="dimmed" truncate maw={rem(320)}>
            {caption}
          </Text>
        )}
      </Stack>
    </Group>
  );
}
