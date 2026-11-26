import NoDataImage from '@/assets/ircReview/submission-review.png';
import { Image, rem, Stack, Text } from '@mantine/core';

const NoAnnouncements = () => {
  return (
    <Stack my={rem(24)} justify="center" align="center">
      <Image w={rem(80)} h={rem(80)} src={NoDataImage} alt="No Data" />
      <Stack gap={rem(4)} ta="center">
        <Text fz="body_l" fw={500}>
          No announcements yet.
        </Text>
        <Text fz="body_s" c="dimmed">
          Stay tuned for updates!
        </Text>
      </Stack>
    </Stack>
  );
};

export default NoAnnouncements;
