import useFilter from '@hooks/useFilter';
import { MonthPickerInput } from '@mantine/dates';
import { IconCalendar } from '@tabler/icons-react';
import dayjs from 'dayjs';

interface IPeriodFilters {
  from_month?: string;
  to_month?: string;
}

const toDate = (month?: string) =>
  month ? dayjs(`${month}-01`).toDate() : null;
const toMonth = (value: Date | null) =>
  value ? dayjs(value).format('YYYY-MM') : '';

/**
 * The page period, a month range (from_month / to_month, YYYY-MM). Pick one
 * month or several; clear for all time. Review counts use the assigned date,
 * payments the review-submitted date.
 */
export default function PeriodFilter() {
  const { filters, setFilters } = useFilter<IPeriodFilters>();

  return (
    <MonthPickerInput
      type="range"
      allowSingleDateInRange
      size="xs"
      w={{ base: '100%', sm: 220 }}
      placeholder="Period: all time"
      aria-label="Period"
      clearable
      maxDate={new Date()}
      leftSection={<IconCalendar size={16} />}
      data-testid="period-filter"
      value={[toDate(filters?.from_month), toDate(filters?.to_month)]}
      onChange={([from, to]) => {
        // Wait for the second month unless the range is cleared
        if (from && !to) return;
        setFilters({ from_month: toMonth(from), to_month: toMonth(to) });
      }}
    />
  );
}
