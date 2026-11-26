import { POST_APPROVAL_REPORT_TYPES } from '@/constants/protocols';
import useTranslation from '@hooks/useTranslation';
import { Card, rem, Stack } from '@mantine/core';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { useParams } from 'react-router-dom';
import NoPostApprovalData from '../../components/NoPostApprovalData';
import PostApprovalTitleComponent from '../../components/TitleComponent';
import { usePostApprovalReports } from '../../hooks/usePostApprovalReports';
import SAECard from './components/SAECard';
import SAEHeaderAction from './components/SAEHeaderAction';

export default function ProtocolSAEs() {
  const { t } = useTranslation();
  const { id } = useParams();
  const { isPureSecretaryRole } = useProtocolReviewUtils({
    protocolId: id,
  });
  const [, saes] = usePostApprovalReports(
    POST_APPROVAL_REPORT_TYPES.SAE_REPORT,
  );
  const saeList = isPureSecretaryRole
    ? saes.data?.data?.results?.filter((sae) => sae?.status !== 'draft')
    : saes.data?.data?.results;

  return (
    <Card radius="xxl" bg="white" p={rem(24)}>
      <Stack>
        <PostApprovalTitleComponent
          title={t('postApproval.protocolSAEs.title')}
          subtitle={t('postApproval.protocolSAEs.desc')}
          action={<SAEHeaderAction />}
        />
        {Array.isArray(saeList) && saeList?.length > 0 ? (
          saeList?.map((sae) => <SAECard key={sae.id as number} sae={sae} />)
        ) : (
          <NoPostApprovalData
            title="No SAE Reports yet."
            subtitle="You will see saes reports after you submit saes."
          />
        )}
      </Stack>
    </Card>
  );
}
