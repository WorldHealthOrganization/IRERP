import { Center, Container, Image, rem, Stack, Text } from '@mantine/core';

import protocolModuleImage from '@/assets/empty-state.png';

interface IProtocolModuleProps {
  mettingPanel?: boolean;
}
const ProtocolModule = ({ mettingPanel }: IProtocolModuleProps) => {
  return (
    <Container mah={600} h={408} size={'xxl'} data-testid="protocol-module">
      <Center h="100%">
        <Stack justify="center" align="center" gap={rem(4)} maw={460}>
          <Image src={protocolModuleImage} height={160} w={160} py={rem(10)} />
          <Text fw={500}>
            {mettingPanel
              ? 'Meetings module coming soon'
              : 'Protocols module coming soon'}
          </Text>
          <Text fw={400} c="dimmed" ta="center" size="sm">
            {mettingPanel
              ? 'You’ll soon be able to view, submit, and track meetings data directly from your dashboard.'
              : 'You’ll soon be able to view, submit, and track research protocols directly from your dashboard.'}
          </Text>
          <Text fw={400} size="sm" c="gray.4">
            We will notify you when this module goes live.
          </Text>
        </Stack>
      </Center>
    </Container>
  );
};

export default ProtocolModule;
