import MultiSelectWithCheckbox from '@components/MultiSelectWithCheckbox';
import { TrendChart } from '@components/charts/TrendChart';
import { Card } from '@mantine/core';
import { getChartTooltipProps } from '@pages/auth/reportsAndAnalytics/components/ChartTooltip';
import currencyFormatter from '@utils/stringUtils';
import { useResearchAreaInvestmentTrendsReport } from '../../../hooks/researchInvestmentReportQueries';

export default function ResearchAreaInvestmentTrendsChart({
  query,
}: {
  query: string;
}) {
  const { series, data, filterOptions, onFilterChange, selectedFilters } =
    useResearchAreaInvestmentTrendsReport({ query });

  const chartData = data?.data?.data?.results || [];
  const years = chartData
    .map((d: { year: string | number }) => Number(d.year))
    .filter((y: number) => !isNaN(y));
  const minYear = years.length > 0 ? Math.min(...years) : 0;
  const maxYear = years.length > 0 ? Math.max(...years) : 0;
  const yearsCount = maxYear - minYear > 0 ? maxYear - minYear + 1 : 0;

  const currencyValueFormatter = (value: number) =>
    currencyFormatter(value || 0);

  return (
    <Card shadow="sm" radius="md" p="md" h="100%">
      <TrendChart
        title={`${yearsCount}-Year Research Area Investment Trends`}
        description={`Total investment per research area from ${minYear} to ${maxYear} (in millions)`}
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
        valueFormatter={currencyValueFormatter}
        tooltipProps={getChartTooltipProps(currencyValueFormatter)}
        yAxisProps={{
          tickFormatter: currencyValueFormatter,
          width: 150,
        }}
        gridAxis="xy"
      />
    </Card>
  );
}
