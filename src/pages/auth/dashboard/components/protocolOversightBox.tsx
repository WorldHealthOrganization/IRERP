import {
  Button,
  Center,
  Flex,
  Group,
  Paper,
  rem,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { IconChartHistogram } from '@tabler/icons-react';

interface IProtocolOversight {
  title: React.ReactNode;
  desc?: React.ReactNode;
  count: React.ReactNode;
  color: string;
  view?: boolean;
  height?: string;
  onView?: () => void; // <-- callback when View All is clicked
}

export default function ProtocolOversightBox({
  title,
  count,
  color,
  desc,
  view = false,
  height = rem(150),
  onView,
}: IProtocolOversight) {
  return (
    <Paper withBorder p="md" h="100%">
      <Stack className={color} h={height}>
        <Flex justify="space-between">
          <Group wrap="nowrap" justify="start" align="start">
            <IconChartHistogram color="gray" />
            <Text c="dimmed" fz="caption_l" fw={500}>
              {title}
            </Text>
          </Group>
          {view && onView && (
            <Button
              size="sm"
              variant="subtle"
              onClick={onView} // <-- call the dynamic navigation
            >
              <Text c="dimmed" fz="caption_l" fw={500}>
                View All
              </Text>
            </Button>
          )}
        </Flex>
        <Center h="100%">
          <Stack align="center" gap={rem(5)}>
            <Title fw={600} order={5}>
              {count}
            </Title>
            <Text c="dimmed" fz="caption_l" fw={500}>
              {desc}
            </Text>
          </Stack>
        </Center>
      </Stack>
    </Paper>
  );
}
