import { Box, Card, Text, Title } from '@mantine/core';
import { ChartWrapper } from '@pages/auth/reportsAndAnalytics/components/ChartWrapper';
import useResearcherByAreaReport from '@pages/auth/reportsAndAnalytics/hooks/useResearcherByAreaReport';
import { generateDistinctColors } from '@utils/colors.utils';
import { ResponsiveContainer, Tooltip, Treemap } from 'recharts';

interface CustomTreemapContentProps {
  x: number;
  y: number;
  width: number;
  height: number;
  index: number;
  name: string;
  value: number;
}

const CustomTreemapContent = (props: unknown) => {
  const { x, y, width, height, index, name, value } =
    props as CustomTreemapContentProps;
  const colors = generateDistinctColors(30);

  // Don't render text if the box is too small
  const isBoxToSmall = width < 40 || height < 24;

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        style={{
          fill: colors[index % colors.length],
          stroke: '#fff',
          strokeWidth: 2,
        }}
      />
      {!isBoxToSmall && (
        <foreignObject
          x={x + 4}
          y={y + 4}
          width={Math.max(0, width - 8)}
          height={Math.max(0, height - 8)}
          style={{ pointerEvents: 'none' }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              width: '100%',
              height: '100%',
              textAlign: 'center',
              color: '#fff',
            }}
          >
            {width > 50 && height > 32 && (
              <div
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  display: '-webkit-box',
                  WebkitLineClamp: height > 70 ? 3 : height > 45 ? 2 : 1,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  width: '100%',
                  wordBreak: 'break-word',
                  lineHeight: 1.2,
                  textShadow: '0px 1px 3px rgba(0,0,0,0.5)',
                }}
                title={name}
              >
                {name}
              </div>
            )}
            {width > 50 && height > 50 && (
              <div
                style={{
                  fontSize: '0.7rem',
                  fontWeight: 500,
                  marginTop: '4px',
                  opacity: 0.95,
                  textShadow: '0px 1px 2px rgba(0,0,0,0.5)',
                }}
              >
                {value.toLocaleString()}
              </div>
            )}
          </div>
        </foreignObject>
      )}
    </g>
  );
};

interface CustomTooltipProps {
  active?: boolean;
  payload?: {
    value: number;
    payload: {
      name: string;
      value: number;
    };
  }[];
  total: number;
}

const CustomTooltip = ({ active, payload, total }: CustomTooltipProps) => {
  if (!active || !payload?.length) return null;

  const p = payload[0];
  const percent = total > 0 ? (p.value / total) * 100 : 0;

  return (
    <Box
      p="sm"
      bg="rgba(255, 255, 255, 0.95)"
      style={{
        border: '1px solid #e9ecef',
        borderRadius: 8,
        display: 'flex',
        flexDirection: 'column',
        maxWidth: 340,
        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
      }}
    >
      <Text size="sm" fw={600} lineClamp={3}>
        {p.payload.name}
      </Text>
      <Text size="xs" c="dimmed" mt={4}>
        Researchers:{' '}
        <Text span fw={600} c="dark.7">
          {p.value.toLocaleString()}
        </Text>
        {total > 0 && (
          <Text span fw={500} c="blue.6">
            {' '}
            • {percent.toFixed(2)}%
          </Text>
        )}
      </Text>
    </Box>
  );
};

export default function ResearchAreaDistributionChart({
  query,
}: {
  query: string;
}) {
  const { data } = useResearcherByAreaReport({
    query,
  });

  const chartData = data?.data?.data || [];

  const checkedChartData = chartData?.every((i) => Number(i.value) === 0)
    ? []
    : chartData;

  const totalResearchers = chartData.reduce(
    (sum: number, item: { value: number }) => sum + item.value,
    0,
  );

  return (
    <Card shadow="sm" radius="md" p="md">
      <Title order={6} mb={4}>
        Research Area Distribution
      </Title>

      <Text c="dimmed" size="sm" mb="xl">
        Number of researchers working in each research area
      </Text>
      <Box pos="relative" h={380}>
        <ChartWrapper
          data={checkedChartData as unknown as Record<string, unknown>[]}
        >
          <ResponsiveContainer width="100%" height="100%">
            <Treemap
              data={chartData}
              dataKey="value"
              aspectRatio={4 / 3}
              stroke="#fff"
              content={<CustomTreemapContent />}
              isAnimationActive
              animationEasing="linear"
            >
              <Tooltip
                content={<CustomTooltip total={totalResearchers} />}
                wrapperStyle={{ outline: 'none' }}
              />
            </Treemap>
          </ResponsiveContainer>
        </ChartWrapper>
      </Box>
      <Text ta="center" mt="md" size="sm" c="dimmed">
        Total Researchers: {totalResearchers}
      </Text>
    </Card>
  );
}
