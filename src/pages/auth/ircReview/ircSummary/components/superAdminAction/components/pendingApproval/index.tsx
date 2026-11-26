import { IListReponse } from '@/interface/api.interface';
import { TAppSetting } from '@/validations/appSetting.validation';
import useFetch from '@hooks/useFetch';
import useIrc from '@hooks/useIrc';
import { Stack } from '@mantine/core';
import useFollowUps from '@pages/auth/ircReview/hooks/useFollowUps';
import Followup from '@pages/auth/ircReview/ircSummary/components/followup';
import FollowUpReviewUpdate from '@pages/auth/ircReview/ircSummary/components/followup/FollowUpReviewUpdate';
import PhysicalVisitMendatory from '@pages/auth/ircReview/ircSummary/components/PhysicalVisitMendatory';
import PhysicalVisitStatus from '@pages/auth/ircReview/ircSummary/components/reviewStatus/components/physicalVisitStatus';
import StatusPage from '@pages/auth/ircReview/ircSummary/components/superAdminAction/components/pendingApproval/components/statusPage';
import { getIrcStatus, IRCSTATUS } from '@utils/irc.utils';
import { useParams } from 'react-router-dom';

const PendingApprovalIrc = () => {
  const { id } = useParams();
  const ircDetails = useIrc({ ircId: id as ID, options: { enabled: !!id } });
  const ircStatus = getIrcStatus(ircDetails?.data?.data);
  const followUps = useFollowUps({
    irc: id as ID,
    isSuperAdmin: true,
    isRenewal: ircDetails?.data?.data?.under_renewal,
    options: { enabled: !!ircDetails?.data },
  });

  const appSettings = useFetch<'get', IListReponse<TAppSetting>>(
    `/app-settings/`,
    'get',
    {},
    'limit=all',
  );
  const hasPhysicalVisitMendatory: boolean =
    appSettings?.data?.data?.results?.some(
      (setting) =>
        setting?.field_key === 'IRC_REQUIRE_PHYSICAL_VISIT' &&
        setting?.field_value === 'true',
    ) &&
    !ircDetails?.data?.data?.completed_physical_visit &&
    !ircDetails?.data?.data?.marked_for_physical_visit
      ? true
      : false;

  return (
    <Stack gap={0} w="full">
      {hasPhysicalVisitMendatory && <PhysicalVisitMendatory />}
      {ircStatus == IRCSTATUS.PENDING_APPROVAL_REVISED_SUBMISSION && (
        <FollowUpReviewUpdate
          followUps={followUps.fixedFollowUps}
          isFollowUpsLoading={followUps.isLoading}
        />
      )}
      <Followup />
      {ircDetails?.data?.data?.marked_for_physical_visit && (
        <PhysicalVisitStatus />
      )}
      {followUps.allFollowUps.length < 1 && <StatusPage />}
    </Stack>
  );
};

export default PendingApprovalIrc;
