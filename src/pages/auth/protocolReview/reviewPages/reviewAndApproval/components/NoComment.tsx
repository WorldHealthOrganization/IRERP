import Translation from '@components/Translation';
import { Center, Text } from '@mantine/core';

export default function NoComment() {
  return (
    <Center
      bg="orange.0"
      p="sm"
      className="border border-[--mantine-color-orange-7] rounded-md"
    >
      <Text c="dimmed" fw={400} ta="center" fz="body_s">
        <Translation tkey="protocolReview.tabs.review.comments.noComment" />
      </Text>
    </Center>
  );
}
