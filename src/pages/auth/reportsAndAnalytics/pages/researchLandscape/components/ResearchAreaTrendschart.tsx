import MultiSelectWithCheckbox from '@components/MultiSelectWithCheckbox';
import { TrendChart } from '@components/charts/TrendChart';
import { Card } from '@mantine/core';
import { getChartTooltipProps } from '@pages/auth/reportsAndAnalytics/components/ChartTooltip';
import { useResearchAreaTrend } from '../../../hooks/useTrendReports';

export default function ResearchAreaTrendschart({ query }: { query: string }) {
  const {
    series,
    data: chartData,
    filterOptions,
    onFilterChange,
    selectedFilters,
  } = useResearchAreaTrend({ query });
  const years = chartData
    .map((d: { year: string | number }) => Number(d.year))
    .filter((y: number) => !isNaN(y));
  const minYear = years.length > 0 ? Math.min(...years) : 0;
  const maxYear = years.length > 0 ? Math.max(...years) : 0;
  const yearsCount = maxYear - minYear > 0 ? maxYear - minYear + 1 : 0;

  return (
    <Card shadow="sm" radius="md" p="md" h="100%">
      <TrendChart
        title={`${yearsCount}-Year Research Area Trends`}
        description={`Trends by research area from ${minYear} to ${maxYear}`}
        data={chartData}
        dataKey="year"
        series={series}
        height={700}
        headerRight={
          <MultiSelectWithCheckbox
            data={filterOptions}
            value={selectedFilters}
            size="sm"
            onChange={onFilterChange}
            placeholder="Select research areas to display"
            selectedCountLabel="{count} research areas selected"
            searchable
            clearable
          />
        }
        tooltipProps={getChartTooltipProps()}
        gridAxis="xy"
      />
    </Card>
  );
}
