import { IPayment, ISponsorAndBudget } from '@/interface/protocol.interface';
import { Paper, SimpleGrid, Text } from '@mantine/core';
import { formatDate } from '@utils/date.utils';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { formatMoney } from './detail.utils';

interface QuickStatsBarProps {
  payment?: IPayment | null;
  sponsorAndBudget?: ISponsorAndBudget;
}

export const isSelfSponsored = (data?: ISponsorAndBudget) =>
  typeof data?.is_self_sponsored === 'boolean'
    ? data.is_self_sponsored
    : String(data?.is_self_sponsored) === 'true';

/** The key figures, as stat cards like the reviewer details page */
export default function QuickStatsBar({
  payment,
  sponsorAndBudget,
}: QuickStatsBarProps) {
  const stats = [
    {
      label: 'Submission fee',
      value: formatMoney(payment?.protocol_submission_fee, payment?.currency),
      highlight: true,
    },
    {
      label: 'Deposited',
      value: formatMoney(payment?.transaction_amount, payment?.currency),
    },
    {
      label: 'Payment method',
      value: payment?.payment_method
        ? normalizeSnakeCase(payment.payment_method)
        : null,
    },
    {
      label: 'Funding model',
      value: sponsorAndBudget
        ? isSelfSponsored(sponsorAndBudget)
          ? 'Self-sponsored'
          : 'Externally sponsored'
        : null,
    },
    {
      label: 'Total budget',
      value: formatMoney(
        sponsorAndBudget?.total_budget,
        sponsorAndBudget?.total_budget_currency,
        false,
      ),
    },
    {
      label: 'Transaction date',
      value: formatDate(payment?.transaction_date) || null,
    },
  ];

  return (
    <SimpleGrid
      cols={{ base: 2, sm: 3, lg: 6 }}
      spacing="md"
      data-testid="fee-stats"
    >
      {stats.map((stat) => (
        <Paper
          key={stat.label}
          p="md"
          radius="md"
          withBorder
          bg={stat.highlight ? 'blue.0' : undefined}
          style={
            stat.highlight
              ? { borderColor: 'var(--mantine-color-blue-3)' }
              : undefined
          }
        >
          <Text fw={700} fz="body_s" c={stat.value ? 'black' : 'dimmed'}>
            {stat.value ?? '-'}
          </Text>
          <Text c="dimmed" fz="caption_l">
            {stat.label}
          </Text>
        </Paper>
      ))}
    </SimpleGrid>
  );
}
