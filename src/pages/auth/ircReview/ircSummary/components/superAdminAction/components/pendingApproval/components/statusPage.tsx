import awaiting from '@/assets/ircReview/awaiting-admin-response.png';
import globalSummary from '@/assets/ircReview/global-summary.png';
import pendingApproval from '@/assets/ircReview/pending-approval.png';
import { IListReponse } from '@/interface/api.interface';
import { TAppSetting } from '@/validations/appSetting.validation';
import { TSystemValidationIssues } from '@/validations/systemIssues.validation';
import { usePlatformSettings } from '@hooks/useAppSettings';
import useFetch from '@hooks/useFetch';
import useIrc from '@hooks/useIrc';
import useFollowUps from '@pages/auth/ircReview/hooks/useFollowUps';
import ReviewStatusPage from '@pages/auth/ircReview/ircSummary/components/reviewStatus/reviewStatusPage';
import { isNotEmptyArray } from '@utils/array.utils';
import { getIrcStatus, IRCSTATUS } from '@utils/irc.utils';
import { useRolePermission } from '@utils/rolePermissions';
import { useParams } from 'react-router-dom';

const StatusPage = () => {
  const { id } = useParams();
  const ircDetails = useIrc({ ircId: id as ID, options: { enabled: !!id } });
  const ircStatus = getIrcStatus(ircDetails?.data?.data);
  const { isSuperAdmin } = useRolePermission({ ircId: id });
  const { settings } = usePlatformSettings();
  const { pendingFollowUps } = useFollowUps({
    irc: id as ID,
    isSuperAdmin,
  });

  const appSettings = useFetch<'get', IListReponse<TAppSetting>>(
    `/app-settings/`,
    'get',
    {
      enabled: ircStatus?.includes(IRCSTATUS.PENDING_APPROVAL),
    },
    'limit=all',
  );

  const systemValidationIssues = useFetch<
    'get',
    IListReponse<TSystemValidationIssues>
  >(`/irc/${id}/system-validation/`, 'get', {
    enabled: !!id,
  });

  const hasSystemValidationIssues: boolean = isNotEmptyArray(
    systemValidationIssues?.data?.data?.results,
  );

  const hasPhysicalVisitCheck: boolean =
    appSettings?.data?.data?.results?.some(
      (setting) =>
        setting?.field_key === 'IRC_REQUIRE_PHYSICAL_VISIT' &&
        setting?.field_value === 'true',
    ) && !ircDetails?.data?.data?.completed_physical_visit
      ? false
      : true;

  let props: {
    img: string;
    title: string;
    desc: string;
    subDesc?: string;
    show?: boolean;
  };

  if (
    ircStatus?.includes(IRCSTATUS.PENDING_APPROVAL_INITIAL_SUBMISSION) ||
    ircStatus?.includes(IRCSTATUS.ACTIVE_INITIAL_SUBMISSION)
  ) {
    props = {
      img: pendingApproval,
      title: ircStatus?.includes(IRCSTATUS.ACTIVE_INITIAL_SUBMISSION)
        ? `Renewal Application Pending Review and Approval.`
        : `Submission Review Pending Approval`,
      desc: ircStatus?.includes(IRCSTATUS.ACTIVE_INITIAL_SUBMISSION)
        ? `Before approving, ensure that all supporting documents and attachments have been thoroughly reviewed using the tabs above.`
        : `There are no unresolved flagged items.`,
      subDesc: ircStatus?.includes(
        IRCSTATUS.PENDING_APPROVAL_INITIAL_SUBMISSION,
      )
        ? `Before approving, ensure that all supporting documents and attachments have been thoroughly reviewed using the tabs above`
        : '',
    };
  } else if (
    hasSystemValidationIssues ||
    ircStatus?.includes(IRCSTATUS.PENDING_APPROVAL_PENDING_RESUBMISSION) ||
    ircStatus?.includes(IRCSTATUS.ACTIVE_PENDING_RESUBMISSION)
  ) {
    props = {
      img: awaiting,
      title: `Awaiting ${settings?.erc_name} Admin’s Response`,

      desc: `This submission is currently on hold due to unresolved flagged items.
            Please wait for the ${settings?.erc_name} Admin to address the required updates.`,
      subDesc: `Once the ${settings?.erc_name} Admin resolves the flagged items and submits updates, you will be notified to proceed with the next review step.`,
    };
  } else if (
    !hasSystemValidationIssues &&
    !isNotEmptyArray(pendingFollowUps) &&
    !hasPhysicalVisitCheck
  ) {
    props = {
      img: globalSummary,
      title: 'Everything seems in order!',
      desc: 'You currently don’t have any follow-up tasks assigned by the Super Admin. Check back later or review the application details for any updates.',
      subDesc: '',
    };
  } else {
    props = {
      img: '',
      title: '',
      desc: '',
      subDesc: '',
      show: false,
    };
  }

  return (
    <>
      <ReviewStatusPage {...props} />
    </>
  );
};

export default StatusPage;
