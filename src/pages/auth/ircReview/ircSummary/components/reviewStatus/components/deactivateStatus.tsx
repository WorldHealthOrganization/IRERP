import deactivated from '@/assets/ircReview/deactivated.png';
import { Card, Image, rem, Stack, Text, useMantineTheme } from '@mantine/core';

const DeactivateStatus = () => {
  const theme = useMantineTheme();
  return (
    <>
      <Card
        py={rem(50)}
        radius="lg"
        bg={theme.colors.red[0]}
        shadow="xs"
        style={{
          border: `${theme.colors.red[7]} solid 1px`,
        }}
      >
        <Stack justify="center" align="center" py="lg" gap={rem(8)}>
          {<Image src={deactivated} alt="IRC Deactivated" h={90} w={90} />}
          <Text size="body_l" fw={500} ta="center">
            IRC Deactivated
          </Text>
          <Stack gap={rem(2)} justify="center" align="center">
            <Text
              ta="center"
              c={'gray'}
              fw={400}
              size="body_s"
              w="30vw"
              mb={rem(8)}
            >
              This IRC has been marked as deactivated. All relevent members have
              been notified.
            </Text>
            <Text ta="center" c="dimmed" fw={400} size="caption_l" w="25vw">
              This action has been logged in the system and the IRC has been
              moved to the deactivated IRC registry.
            </Text>
          </Stack>
        </Stack>
      </Card>
    </>
  );
};

export default DeactivateStatus;
