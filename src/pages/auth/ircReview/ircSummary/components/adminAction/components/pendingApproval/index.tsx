import awaiting from '@/assets/ircReview/awaiting-admin-response.png';
import { IListReponse } from '@/interface/api.interface';
import { IRC } from '@/interface/irc.interface';
import { TSystemValidationIssues } from '@/validations/systemIssues.validation';
import useFetch from '@hooks/useFetch';
import useIrc from '@hooks/useIrc';
import { rem, Stack, Text } from '@mantine/core';
import useFollowUps from '@pages/auth/ircReview/hooks/useFollowUps';
import Followup from '@pages/auth/ircReview/ircSummary/components/followup';
import PhysicalVisitStatus from '@pages/auth/ircReview/ircSummary/components/reviewStatus/components/physicalVisitStatus';
import ReviewStatusPage from '@pages/auth/ircReview/ircSummary/components/reviewStatus/reviewStatusPage';
import SystemValidation from '@pages/auth/ircReview/ircSummary/components/SystemValidation';
import { isNotEmptyArray } from '@utils/array.utils';
import { getIrcStatus, IRCSTATUS } from '@utils/irc.utils';
import { useRolePermission } from '@utils/rolePermissions';
import { useParams } from 'react-router-dom';

const PendingApprovalIrc = () => {
  const { id } = useParams();
  const { isSuperAdmin } = useRolePermission({ ircId: id });
  const ircDetails = useIrc({ ircId: id as ID, options: { enabled: !!id } });
  const ircStatus = getIrcStatus(ircDetails?.data?.data);
  const followUps = useFollowUps({
    irc: id as ID,
    isSuperAdmin,
  });

  const systemValidationIssues = useFetch<
    'get',
    IListReponse<TSystemValidationIssues>
  >(`/irc/${id}/system-validation/`, 'get', {
    enabled: !!id,
  });
  const hasSystemValidationIssues: boolean = isNotEmptyArray(
    systemValidationIssues?.data?.data?.results,
  );

  return (
    <>
      {!ircDetails?.data?.data?.marked_for_physical_visit &&
        ircStatus?.includes(
          IRCSTATUS.PENDING_APPROVAL_PENDING_RESUBMISSION,
        ) && (
          // && followUps.fixedFollowUps.concat(followUps.pendingFollowUps).length >0
          <Stack
            gap={rem(0)}
            w={rem(570)}
            mb={rem(16)}
            data-testid="pending-approval"
          >
            <Text fz="body_l" fw={500}>
              Pending Actions
            </Text>
            <Text fz="body_s" c="dimmed">
              The following items require action before the submission can
              proceed. Items are grouped by responsibility for clarity.
            </Text>
          </Stack>
        )}

      {hasSystemValidationIssues && (
        <SystemValidation irc={ircDetails?.data?.data as IRC} />
      )}
      {ircStatus === IRCSTATUS.PENDING_APPROVAL_PENDING_RESUBMISSION && (
        <Followup />
      )}
      {ircDetails?.data?.data?.marked_for_physical_visit && (
        <PhysicalVisitStatus />
      )}
      {followUps.allFollowUps.length < 1 && (
        <ReviewStatusPage
          img={awaiting}
          title="Pending Approval"
          desc="There are no unresolved flagged items."
        />
      )}
    </>
  );
};

export default PendingApprovalIrc;
