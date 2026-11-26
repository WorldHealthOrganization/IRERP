import { POST_APPROVAL_REPORT_TYPES } from '@/constants/protocols';
import useTranslation from '@hooks/useTranslation';
import { Card, rem, Stack } from '@mantine/core';
import NoPostApprovalData from '../../components/NoPostApprovalData';
import PostApprovalTitleComponent from '../../components/TitleComponent';
import { usePostApprovalReports } from '../../hooks/usePostApprovalReports';
import DeviationCard from './components/DeviationCard';
import DeviationHeaderAction from './components/DeviationHeaderAction';

export default function ProtocolDeviations() {
  const { t } = useTranslation();
  const [, deviationsQuery] = usePostApprovalReports(
    POST_APPROVAL_REPORT_TYPES.DEVIATION_REPORT,
  );

  return (
    <Card radius="xxl" bg="white" p={rem(24)}>
      <Stack>
        <PostApprovalTitleComponent
          title={t('postApproval.protocolDeviations.title')}
          subtitle={t('postApproval.protocolDeviations.desc')}
          action={<DeviationHeaderAction />}
        />
        {deviationsQuery?.data?.data?.count ? (
          deviationsQuery.data.data.results.map((deviation) => (
            <DeviationCard key={deviation.id as number} deviation={deviation} />
          ))
        ) : (
          <NoPostApprovalData
            title="No Deviation Reports yet."
            subtitle="You will see deviations reports after you submit deviations."
          />
        )}
      </Stack>
    </Card>
  );
}
