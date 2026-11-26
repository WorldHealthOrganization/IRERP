import noCommentImage from '@/assets/empty-state.png';
import { Card, Image, rem, Stack, Text } from '@mantine/core';

export default function NoCommentComponent() {
  return (
    <>
      <Card py={rem(50)} radius="lg" shadow="none" bg="transparent">
        <Stack justify="center" align="center" py="lg" gap={rem(8)}>
          <Image src={noCommentImage} alt="Initial Submission" h={90} w={90} />
          <Text fz="body_l" fw={500} ta="center">
            No Comment added yet
          </Text>
          <Text fz="caption_l" fw={400} ta="center" c="dimmed">
            Comments will appear here once you start adding them during the
            review process.
          </Text>
        </Stack>
      </Card>
    </>
  );
}
