import { BarChart } from '@mantine/charts';
import { Box, Card, SimpleGrid, Text, Title } from '@mantine/core';
import { ResponsiveContainer, Tooltip, Treemap } from 'recharts';
import useResearchAreaReport from '../../../hooks/useResearchAreaReport';
import useResearchDomainReport from '../../../hooks/useResearchDomainReport';

// Access modern palette indirectly or define a local subset for the treemap
const TREEMAP_COLORS = [
  '#4361ee',
  '#3a0ca3',
  '#7209b7',
  '#f72585',
  '#4cc9f0',
  '#06d6a0',
  '#ffd166',
  '#ef476f',
  '#118ab2',
  '#073b4c',
  '#8338ec',
  '#fb5607',
  '#ffbe0b',
];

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

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        style={{
          fill: TREEMAP_COLORS[index % TREEMAP_COLORS.length],
          stroke: '#fff',
          strokeWidth: 2,
        }}
      />
      {width > 50 && height > 30 && (
        <text
          x={x + width / 2}
          y={y + height / 2}
          textAnchor="middle"
          fill="#fff"
          fontSize={12}
          fontWeight={500}
          style={{ pointerEvents: 'none' }}
        >
          {name && name.length > 10 ? `${name.substring(0, 10)}...` : name}
        </text>
      )}
      {width > 50 && height > 50 && (
        <text
          x={x + width / 2}
          y={y + height / 2 + 16}
          textAnchor="middle"
          fill="rgba(255,255,255,0.8)"
          fontSize={11}
          style={{ pointerEvents: 'none' }}
        >
          {value}
        </text>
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
}

const CustomTooltip = ({ active, payload }: CustomTooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <Box
        p="xs"
        bg="white"
        style={{
          border: '1px solid #ccc',
          borderRadius: 4,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Text size="sm" fw={500}>
          {payload[0].payload.name}
        </Text>
        <Text size="xs" c="dimmed">
          Studies: {payload[0].value}
        </Text>
      </Box>
    );
  }
  return null;
};

export default function ResearchDomainAndAreaCharts({
  query,
}: {
  query: string;
}) {
  const researchDomainReport = useResearchDomainReport({ query });
  const researchAreaReport = useResearchAreaReport({ query });

  const domainData = researchDomainReport?.data?.data?.data || [];
  const areaData = researchAreaReport?.data?.data?.data || [];

  return (
    <SimpleGrid cols={{ base: 1, lg: 2 }} spacing="xl">
      <Card shadow="sm" radius="md" p="md">
        <Title order={5} mb="xs">
          Research Domain Distribution
        </Title>
        <Text c="dimmed" size="sm" mb="md">
          Protocols by primary research domain
        </Text>
        <Box h={300}>
          <BarChart
            h={300}
            data={domainData}
            dataKey="name"
            series={[{ name: 'value', label: 'Protocols', color: '#7209b7' }]}
            orientation="vertical"
            yAxisProps={{ width: 150 }}
            withTooltip
          />
        </Box>
      </Card>

      <Card shadow="sm" radius="md" p="md">
        <Title order={5} mb="xs">
          Research Areas
        </Title>
        <Text c="dimmed" size="sm" mb="md">
          Distribution across research areas
        </Text>
        <Box h={300}>
          <ResponsiveContainer width="100%" height="100%">
            <Treemap
              data={areaData}
              dataKey="value"
              aspectRatio={4 / 3}
              stroke="#fff"
              content={<CustomTreemapContent />}
            >
              <Tooltip content={<CustomTooltip />} />
            </Treemap>
          </ResponsiveContainer>
        </Box>
      </Card>
    </SimpleGrid>
  );
}
