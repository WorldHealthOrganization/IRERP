import {
  Box,
  Center,
  Image,
  rem,
  Stack,
  Text,
  useMantineTheme,
} from '@mantine/core';
import image from '../../../../../assets/ircReview/pending-approval.png';
const RenewalSubmitted = () => {
  const theme = useMantineTheme();
  return (
    <Box
      p={rem(16)}
      bg="white"
      style={{
        borderRadius: theme.radius.xl,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <Center h="100%">
        <Stack justify="center" align="center" gap={rem(4)} maw={460}>
          <Image src={image} height={80} w={80} py={rem(10)} />
          <Text fw={500} fz="body_s">
            Renewal Submitted
          </Text>
          <Text fw={500} c="dimmed" ta="center" fz="caption_m">
            Your IRC renewal has been submitted and is currently under review.
            You’ll be notified as soon as a decision is made.
          </Text>
        </Stack>
      </Center>
    </Box>
  );
};

export default RenewalSubmitted;
