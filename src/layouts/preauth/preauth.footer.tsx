import LangSelectButton from '@components/langSelectButton';
import usePreAuthLayout from '@hooks/usePreAuthLayout';
import { Divider, Group, Text } from '@mantine/core';

export default function PreauthFooter() {
  const { footerRightContent } = usePreAuthLayout();
  return (
    <>
      <Divider my="xs" />
      <Group justify="space-between" align="center">
        <LangSelectButton />
        <Text fz="caption_l" c="dimmed">
          {footerRightContent}
        </Text>
      </Group>
    </>
  );
}
