import { Card, rem, Stack, Text } from '@mantine/core';

export default function NoFlaggedCommentComponent() {
  const _noCommentImage = '';

  return (
    <>
      <Card py={rem(28)} radius="xl" bg="orange.0" shadow="none">
        <Stack justify="center" align="center" py="lg" gap={rem(4)}>
          <Text fz="body_l" fw={500} ta="center">
            No Flagged Comment added yet
          </Text>
          <Text fz="caption_l" fw={400} ta="center" c="dimmed">
            Flagged comments will appear here once you start adding them during
            the review process.
          </Text>
        </Stack>
      </Card>
    </>
  );
}
