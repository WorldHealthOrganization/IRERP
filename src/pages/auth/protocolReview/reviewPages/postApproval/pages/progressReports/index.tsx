import { POST_APPROVAL_REPORT_TYPES } from '@/constants/protocols';
import useTranslation from '@hooks/useTranslation';
import { Card, rem, Stack } from '@mantine/core';
import NoPostApprovalData from '../../components/NoPostApprovalData';
import PostApprovalTitleComponent from '../../components/TitleComponent';
import { usePostApprovalReports } from '../../hooks/usePostApprovalReports';
import ProgressReportsCard from './components/ProgressReportsCard';
import ProgressReportsHeaderAction from './components/ProgressReportsHeaderAction';

export default function ProgressReports() {
  const { t } = useTranslation();
  const [progressReports] = usePostApprovalReports(
    POST_APPROVAL_REPORT_TYPES.PROGRESS_REPORT,
  );

  return (
    <Card radius="xxl" bg="white" p={rem(24)}>
      <Stack>
        <PostApprovalTitleComponent
          title={t('postApproval.progressReports.title')}
          subtitle={t('postApproval.progressReports.desc')}
          action={<ProgressReportsHeaderAction />}
        />

        {progressReports.length ? (
          progressReports.map((progressReport, i) => (
            <ProgressReportsCard progressReport={progressReport} key={i} />
          ))
        ) : (
          <NoPostApprovalData
            title="No Progress Reports yet."
            subtitle="You will see progress reports after you submit progress reports."
          />
        )}
      </Stack>
    </Card>
  );
}
