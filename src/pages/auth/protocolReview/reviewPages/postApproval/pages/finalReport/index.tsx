import { POST_APPROVAL_REPORT_TYPES } from '@/constants/protocols';
import useTranslation from '@hooks/useTranslation';
import { Card, rem, Stack } from '@mantine/core';
import NoPostApprovalData from '../../components/NoPostApprovalData';
import PostApprovalTitleComponent from '../../components/TitleComponent';
import { usePostApprovalReports } from '../../hooks/usePostApprovalReports';
import FinalReportCard from './components/FinalReportCard';
import FinalReportHeaderAction from './components/FinalReportHeaderAction';

export default function ProtocolFinalReports() {
  const { t } = useTranslation();
  const [, finalReportsQuery] = usePostApprovalReports(
    POST_APPROVAL_REPORT_TYPES.FINAL_REPORT,
  );

  return (
    <Card radius="xxl" bg="white" p={rem(24)}>
      <Stack>
        <PostApprovalTitleComponent
          title={t('postApproval.protocolFinalReports.title')}
          subtitle={t('postApproval.protocolFinalReports.desc')}
          action={<FinalReportHeaderAction />}
        />
        {finalReportsQuery?.data?.data?.count ? (
          finalReportsQuery.data.data.results.map((finalReport) => (
            <FinalReportCard
              key={finalReport.id as number}
              finalReport={finalReport}
            />
          ))
        ) : (
          <NoPostApprovalData
            title="No Final Reports yet."
            subtitle="You will see final reports after you submit final Reports."
          />
        )}
      </Stack>
    </Card>
  );
}
