import { IListReponse } from '@/interface/api.interface';
import { TAppSetting } from '@/validations/appSetting.validation';
import { TSystemValidationIssues } from '@/validations/systemIssues.validation';
import useFetch from '@hooks/useFetch';
import useIrc from '@hooks/useIrc';
import { isNotEmptyArray } from '@utils/array.utils';
import { getIrcStatus, IRCSTATUS } from '@utils/irc.utils';
import { useRolePermission } from '@utils/rolePermissions';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import useFollowUps from '../hooks/useFollowUps';
import StatusPage from './StatusPage';
export default function IrcApplicationStatus() {
  const { id } = useParams();
  const { checkPermission, isSuperAdmin } = useRolePermission({ ircId: id });

  return <></>;

  const systemValidationIssues = useFetch<
    'get',
    IListReponse<TSystemValidationIssues>
  >(`/irc/${id}/system-validation/`, 'get', {
    enabled: !!id,
  });

  const ircInfo = useIrc({ ircId: id as ID, options: { enabled: !!id } });
  const ircStatus = getIrcStatus(ircInfo?.data?.data);
  const featureFlags = useFetch<'get', IListReponse<TAppSetting>>(
    `/app-settings/`,
    'get',
    {
      enabled: isSuperAdmin && ircStatus?.includes(IRCSTATUS.PENDING_APPROVAL),
    },
  );

  const { pendingFollowUps } = useFollowUps({
    irc: id as ID,
    isSuperAdmin,
  });

  const applicationStatus = useMemo(() => {
    if (
      ircStatus?.includes(IRCSTATUS.PENDING_APPROVAL) &&
      ircInfo?.data?.data?.marked_for_physical_visit
    ) {
      return 'marked_for_physical_visit';
    }

    if (
      checkPermission(['admin']) &&
      ircStatus?.includes(IRCSTATUS.PENDING_APPROVAL)
    ) {
      return 'superadmin_pending_approval';
    }

    if (
      isSuperAdmin &&
      systemValidationIssues?.data?.data?.results &&
      systemValidationIssues?.data?.data?.results.length > 0 &&
      ircStatus?.includes(IRCSTATUS.PENDING_APPROVAL)
    ) {
      return 'awaiting_irc_admin_response';
    }

    if (
      isSuperAdmin &&
      !(
        systemValidationIssues?.data?.data?.results &&
        systemValidationIssues?.data?.data?.results.length > 0
      ) &&
      ircStatus?.includes(IRCSTATUS.PENDING_APPROVAL) &&
      ircInfo?.data?.data?.stage === 'initial_submission'
    ) {
      return 'submission_review_pending_approval';
    }

    if (
      isSuperAdmin &&
      ircStatus?.includes(IRCSTATUS.PENDING_APPROVAL) &&
      ircInfo?.data?.data?.stage === 'pending_resubmission'
    ) {
      return 'awaiting_irc_admin_response';
    }

    if (ircInfo?.data?.data?.irc_status === 'rejected') {
      return 'irc_application_rejected';
    }

    if (ircInfo?.data?.data?.irc_status === 'inactive') {
      return 'irc_application_inactive';
    }

    if (
      isSuperAdmin &&
      !isNotEmptyArray(systemValidationIssues?.data?.data?.results) &&
      !isNotEmptyArray(pendingFollowUps) &&
      (featureFlags?.data?.data?.results?.some(
        (feature) =>
          feature.field_key === 'IRC_REQUIRE_PHYSICAL_VISIT' &&
          feature.field_value === 'true',
      ) && !ircInfo?.data?.data?.completed_physical_visit
        ? false
        : true)
    ) {
      return 'everything_seems_in_order';
    }
    return isSuperAdmin
      ? 'submission_review_pending_approval'
      : 'superadmin_pending_approval';
  }, [
    systemValidationIssues?.data?.data?.results,
    ircInfo?.data?.data?.status,
    ircInfo?.data?.data?.stage,
    featureFlags?.data?.data?.results,
    pendingFollowUps,
  ]);

  return <StatusPage type={applicationStatus} />;
}
