import { SimpleGrid, Title } from '@mantine/core';
import useReportIrcAdmin from '@pages/auth/reportsAndAnalytics/hooks/useReportIrcAdmin';
import {
  IconAlertCircle,
  IconBuildingSkyscraper,
  IconCheck,
  IconClock,
  IconCurrencyDollar,
} from '@tabler/icons-react';
import { SummaryCard } from '../../../components/SummaryCard';
import { useIrcStatsReport } from '../../../hooks/useIrcPerformanceReport';

export default function SummaryCards({ query }: { query: string }) {
  const { data } = useIrcStatsReport({
    query,
  });
  const { isIrcAdmin, ircName } = useReportIrcAdmin();

  const stats = data?.data;

  if (!stats) return null;

  return (
    <>
      {isIrcAdmin && ircName && (
        <Title order={5} mb="xs">
          {ircName}
        </Title>
      )}
      <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} spacing="md">
        {!isIrcAdmin && (
          <SummaryCard
            title="Total IRCs"
            value={stats.total_ircs}
            icon={IconBuildingSkyscraper}
            color="indigo"
            variant="filled"
          />
        )}
        <SummaryCard
          title="Avg Turnaround"
          value={`${stats.avg_turnaround_days} days`}
          icon={IconClock}
          color="green"
          variant="filled"
        />
        <SummaryCard
          title="Approval Rate"
          value={`${stats.approval_rate}%`}
          icon={IconCheck}
          color="cyan"
          variant="filled"
        />
        <SummaryCard
          title="Pending Review"
          value={stats.ircs_in_pending_reviews}
          icon={IconAlertCircle}
          color="indigo"
          variant="filled"
        />
        {/* !Might be needed in future */}
        {/* <SummaryCard
        title="Top Performing IRC"
        value={
          ['number', 'string'].includes(typeof stats.top_performing_irc)
            ? stats.top_performing_irc
            : 0
        }
        icon={IconTrophy}
        color="yellow"
        variant="filled"
      /> */}
        <SummaryCard
          title="Average Final Report Submission Time"
          value={stats.avg_final_report_submission_time}
          icon={IconClock}
          color="purple"
          variant="filled"
        />
        <SummaryCard
          title="Total Processing Fees Received"
          value={stats.total_processing_fees}
          icon={IconCurrencyDollar}
          color="green"
          variant="filled"
        />
        {!isIrcAdmin && (
          <SummaryCard
            title="Total Processing Fees Received By Other IRCs"
            value={stats.total_processing_fees_by_other_irc}
            icon={IconCurrencyDollar}
            color="pink"
            variant="filled"
          />
        )}
      </SimpleGrid>
    </>
  );
}
