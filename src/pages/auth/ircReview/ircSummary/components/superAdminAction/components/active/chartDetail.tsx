import { LineChart } from '@mantine/charts';
import {
  Box,
  Button,
  Card,
  Flex,
  Group,
  Paper,
  rem,
  Select,
  SimpleGrid,
  Stack,
  Text,
  Title,
  useMantineTheme,
} from '@mantine/core';
import {
  IconArrowRight,
  IconChartHistogram,
  IconChevronDown,
  IconPointFilled,
} from '@tabler/icons-react';

const ChartDetail = () => {
  const theme = useMantineTheme();
  const data = [
    {
      date: 'Mar 22',
      Apples: 2890,
      Oranges: 2338,
      Tomatoes: 2452,
    },

    {
      date: 'Mar 24',
      Apples: 3322,
      Oranges: 986,
      Tomatoes: 1821,
    },
    {
      date: 'Mar 25',
      Apples: 3470,
      Oranges: 2108,
      Tomatoes: 2809,
    },
    {
      date: 'Mar 26',
      Apples: 3129,
      Oranges: 1726,
      Tomatoes: 2290,
    },
  ];
  return (
    <Box>
      <Flex py={rem(16)} justify="space-between" align="center">
        <Title order={6}>Reports</Title>
        <Button
          size="xs"
          rightSection={<IconArrowRight color="gray" />}
          variant="outline"
          style={{ borderColor: theme.colors.gray[3] }}
        >
          View all
        </Button>
      </Flex>
      <SimpleGrid cols={2}>
        <Paper withBorder p={rem(20)}>
          <Box>
            <Flex justify="space-between" align="center">
              <Group gap={4}>
                <IconChartHistogram color="gray" />
                <Text fw={500} fz="caption_l" c="dimmed">
                  Protocols
                </Text>
              </Group>
              <Select
                rightSection={<IconChevronDown size={20} />}
                data={[{ value: 'react', label: 'React library' }]}
                placeholder="Last 30 days"
                size="xs"
                w={120}
              />
            </Flex>
            <Flex w="100%" py={rem(20)} gap={rem(4)}>
              <Card
                bg="gray.0"
                p={10}
                w="50%"
                shadow="0"
                style={{
                  borderTopLeftRadius: theme.radius.md,
                  borderBottomLeftRadius: theme.radius.md,
                  borderTopRightRadius: 0,
                  borderBottomRightRadius: 0,
                }}
              >
                <Group m={0} gap={rem(5)}>
                  <IconPointFilled color="blue" />
                  <Text c="dimmed" fw={500} fz="caption_l">
                    Submitted
                  </Text>
                </Group>
                <Stack>
                  <Title ml={rem(4)} order={6}>
                    12
                  </Title>
                </Stack>
              </Card>
              <Card
                bg="gray.0"
                w="50%"
                p={rem(10)}
                shadow="0"
                style={{
                  borderTopLeftRadius: 0,
                  borderBottomLeftRadius: 0,
                  borderTopRightRadius: theme.radius.md,
                  borderBottomRightRadius: theme.radius.md,
                }}
              >
                <Group gap={rem(4)}>
                  <IconPointFilled color="orange" />
                  <Text c="dimmed" fw={500} fz="caption_l">
                    Reviewed
                  </Text>
                </Group>
                <Title order={6} pl={rem(7)}>
                  12
                </Title>
              </Card>
            </Flex>
            <LineChart
              h={100}
              data={data}
              dataKey="date"
              series={[
                { name: 'Apples', color: 'indigo.6' },
                { name: 'Tomatoes', color: 'teal.6' },
              ]}
              curveType="linear"
              tickLine="none"
              gridAxis="y"
              withYAxis={false}
              withDots={false}
            />
          </Box>
        </Paper>
        <Stack gap={rem(10)}>
          <Card bg="gray.0" p={10} shadow="0" h="50%">
            <Group gap={4}>
              <IconChartHistogram color="gray" />
              <Text fw={500} fz="caption_l" c="dimmed">
                Training Complains Rate
              </Text>
            </Group>
            <Title order={4} fw={600} py={rem(6)}>
              87%
            </Title>
            <Text fw={500} fz="caption_l" c="dimmed">
              of members have valid training certificates.{' '}
            </Text>
          </Card>
          <Card bg="gray.0" p={10} shadow="0" h="50%">
            <Group gap={4}>
              <IconChartHistogram color="gray" />
              <Text fw={500} fz="caption_l" c="dimmed">
                Average Review Time
              </Text>
            </Group>
            <Title order={4} fw={600} py={rem(6)}>
              814 days
            </Title>
          </Card>
        </Stack>
      </SimpleGrid>
    </Box>
  );
};

export default ChartDetail;
