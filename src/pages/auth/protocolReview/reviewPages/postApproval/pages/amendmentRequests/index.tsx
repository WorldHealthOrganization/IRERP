import { POST_APPROVAL_REPORT_TYPES } from '@/constants/protocols';
import useTranslation from '@hooks/useTranslation';
import { Card, rem, Stack } from '@mantine/core';
import NoPostApprovalData from '../../components/NoPostApprovalData';
import PostApprovalTitleComponent from '../../components/TitleComponent';
import { usePostApprovalReports } from '../../hooks/usePostApprovalReports';
import AmendmentCard from './components/AmendmentCard';
import AmendmentHeaderAction from './components/AmendmentRequestsAction';

export default function AmendmentRequests() {
  const { t } = useTranslation();

  const [, ammendmentReqQuery] = usePostApprovalReports(
    POST_APPROVAL_REPORT_TYPES.AMENDMENT_REPORT,
  );

  return (
    <Card radius="xxl" bg="white" p={rem(24)}>
      <Stack>
        <PostApprovalTitleComponent
          title={t('postApproval.amendmentRequests.title')}
          subtitle={t('postApproval.amendmentRequests.desc')}
          action={<AmendmentHeaderAction />}
        />
        {ammendmentReqQuery?.data?.data?.count ? (
          ammendmentReqQuery.data.data.results.map((amendment) => (
            <AmendmentCard key={amendment.id as number} amendment={amendment} />
          ))
        ) : (
          <NoPostApprovalData
            title="No Amendment Request yet."
            subtitle="You will see amendment history after you submit amendment request."
          />
        )}
      </Stack>
    </Card>
  );
}
