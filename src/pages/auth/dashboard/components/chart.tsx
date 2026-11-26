import { TSuperAdminDashboard } from '@/validations/dashboard.validation';
import Translation from '@components/Translation';
import { usePlatformSettings } from '@hooks/useAppSettings';
import { DonutChart } from '@mantine/charts';
import {
  Button,
  Divider,
  Flex,
  Group,
  Paper,
  rem,
  Stack,
  Text,
} from '@mantine/core';
import { IconChartHistogram, IconPointFilled } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
const Chart = ({ chartData }: { chartData: TSuperAdminDashboard }) => {
  const { settings } = usePlatformSettings();
  const data = [
    {
      name: `New ${settings?.erc_name}s`,
      value: chartData?.irc?.new ?? 0,
      color: 'orange.6',
    },
    {
      name: 'Onboarding',
      value: chartData?.irc?.onboarding ?? 0,
      color: '#924FE8',
    },
    { name: 'Renewal', value: chartData?.irc?.renewal ?? 0, color: '#E1CDF9' },
  ];

  const navigate = useNavigate();
  const handleRedirect = (requestType: string) => {
    navigate(`/auth/ircs?status=pending_approval&request_type=${requestType}`);
  };

  return (
    <Paper withBorder p={rem(24)} data-testid="mock-chart">
      <Flex p={0} justify="space-between">
        <Group>
          <IconChartHistogram color="gray" />
          <Text fw={500} fz="caption_l">
            <Translation
              tkey="dashboard.chart.title"
              options={{
                IRC: settings?.erc_name,
              }}
            />
          </Text>
        </Group>
        <Button
          variant="filled"
          bg="gray.0"
          size="compact-md"
          onClick={() => navigate('/auth/ircs')}
        >
          <Text c="black" fw={500} fz="caption_l">
            <Translation
              tkey="dashboard.chart.btnText"
              options={{
                IRC: settings?.erc_name,
              }}
            />
          </Text>
        </Button>
      </Flex>
      <Flex align="center" gap={rem(20)} p={rem(15)}>
        <DonutChart
          data={data}
          size={170}
          thickness={15}
          chartLabel={` ${chartData?.irc?.total} ${settings?.erc_name}s`}
        />
        <Stack w="100%">
          <Group align="center" gap="sm" wrap="nowrap">
            <Button
              variant="subtle"
              style={{ backgroundColor: 'transparent' }}
              leftSection={<IconPointFilled color="orange" />}
              size="compact-sm"
              onClick={() => handleRedirect('new_registration')}
            >
              <Translation
                tkey="dashboard.chart.newIrc"
                options={{
                  IRC: settings?.erc_name,
                }}
              />
            </Button>

            <Divider style={{ flex: 1 }} />
            <Text>{chartData?.irc?.new}</Text>
          </Group>
          <Group>
            <Button
              variant="subtle"
              style={{ backgroundColor: 'transparent' }}
              leftSection={<IconPointFilled color="#924FE8" />}
              size="compact-sm"
              onClick={() => handleRedirect('onboarding')}
            >
              <Translation tkey="dashboard.chart.onboarding" />
            </Button>
            <Divider style={{ flex: 1 }} />
            <Text>{chartData?.irc?.onboarding}</Text>
          </Group>
          <Group>
            <Button
              leftSection={<IconPointFilled color="#E1CDF9" />}
              size="compact-sm"
              variant="subtle"
              style={{ backgroundColor: 'transparent' }}
              onClick={() => handleRedirect('renewal')}
            >
              <Translation tkey="dashboard.chart.renewal" />
            </Button>
            <Divider style={{ flex: 1 }} />
            <Text> {chartData?.irc?.renewal}</Text>
          </Group>
        </Stack>
      </Flex>
    </Paper>
  );
};

export default Chart;
