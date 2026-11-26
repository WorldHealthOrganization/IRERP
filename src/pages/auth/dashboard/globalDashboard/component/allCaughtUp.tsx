import { Center, Image, Paper, rem, Stack, Text } from '@mantine/core';
import image from '../../../../../assets/ircReview/global-summary.png';
const AllCaughtUp = () => {
  return (
    <Paper bg="gray.0" mah={216} h={216}>
      <Center h="100%">
        <Stack justify="center" align="center" gap={rem(4)} maw={460}>
          <Image src={image} height={80} w={80} py={rem(10)} />
          <Text fw={500} fz="body_s">
            You're all caught up!
          </Text>
          <Text fw={500} c="dimmed" ta="center" fz="caption_m">
            We’ll notify you when new actions need your attention.
          </Text>
        </Stack>
      </Center>
    </Paper>
  );
};

export default AllCaughtUp;
