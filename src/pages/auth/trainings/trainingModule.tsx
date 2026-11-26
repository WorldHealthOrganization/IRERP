import { Center, Container, Image, rem, Stack, Text } from '@mantine/core';

import protocolModuleImage from '@/assets/empty-state.png';

const TrainingModule = () => {
  return (
    <Container mah={600} h={408}>
      <Center h="100%">
        <Stack justify="center" align="center" gap={rem(4)} maw={460}>
          <Image src={protocolModuleImage} height={160} w={160} py={rem(10)} />
          <Text fw={500}>Trainings module coming soon</Text>
          <Text fw={400} c="dimmed" ta="center" size="sm">
            You’ll soon be able to view, submit, and track research trainings
            directly from your dashboard.
          </Text>
          <Text fw={400} size="sm" c="gray.4">
            We will notify you when trainings go live.
          </Text>
        </Stack>
      </Center>
    </Container>
  );
};

export default TrainingModule;
