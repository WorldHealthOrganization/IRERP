import useFilter from '@hooks/useFilter';
import { Switch } from '@mantine/core';

interface IReviewerPaymentFilters {
  from_month?: string;
  include_earlier?: string;
}

/**
 * "Include unpaid reviews from earlier months": adds reviews still unpaid from
 * before the page's period. Only meaningful when the period has a start month.
 */
export default function PaymentFilters() {
  const { filters, setFilters } = useFilter<IReviewerPaymentFilters>();

  return (
    <Switch
      size="xs"
      label="Include unpaid reviews from earlier months"
      disabled={!filters?.from_month}
      checked={!!filters?.from_month && filters?.include_earlier === 'true'}
      onChange={(event) =>
        setFilters({
          include_earlier: event.currentTarget.checked ? 'true' : '',
        })
      }
      data-testid="include-earlier"
    />
  );
}
