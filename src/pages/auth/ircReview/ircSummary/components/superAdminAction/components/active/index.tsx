import useIrc from '@hooks/useIrc';
import { Box } from '@mantine/core';
import useFollowUps from '@pages/auth/ircReview/hooks/useFollowUps';
import StatusPage from '@pages/auth/ircReview/ircSummary/components/superAdminAction/components/pendingApproval/components/statusPage';
import { isNotEmptyArray } from '@utils/array.utils';
import dayjs from 'dayjs';
import { useParams } from 'react-router-dom';
import Followup from '../../../followup';
import FollowUpReviewUpdate from '../../../followup/FollowUpReviewUpdate';
import ReviewStatusPage from '../../../reviewStatus/reviewStatusPage';

const ActiveIrc = () => {
  const { id } = useParams();
  const irc = useIrc({ ircId: id as ID });
  const dateFormat = import.meta.env.VITE_DATE_FORMAT;
  const deactivateDate =
    !!irc?.data?.data?.deactivated_date &&
    dayjs(irc?.data?.data?.deactivated_date).format(dateFormat);
  const followUps = useFollowUps({
    irc: id as ID,
    isSuperAdmin: true,
    isRenewal: irc?.data?.data?.under_renewal,
    options: { enabled: !!irc?.data },
  });

  if (irc?.data?.data?.scheduled_for_deactivation) {
    return (
      <ReviewStatusPage
        title="IRC Scheduled for Deactivation"
        desc={`This IRC is scheduled for deactivation${deactivateDate ? ` on ${deactivateDate}` : ''}. No further action is required — the deactivation will be processed automatically on the scheduled date.`}
      />
    );
  }

  if (
    isNotEmptyArray(followUps.fixedFollowUps) ||
    irc?.data?.data?.under_renewal
  ) {
    return (
      <Box>
        {isNotEmptyArray(followUps.fixedFollowUps) && (
          <FollowUpReviewUpdate followUps={followUps.fixedFollowUps} />
        )}
        {irc?.data?.data?.under_renewal && (
          <Box>
            <Followup />
            {(followUps.allFollowUps.length < 1 ||
              followUps.fixedFollowUps.concat(followUps.pendingFollowUps)
                .length < 1) && <StatusPage />}
          </Box>
        )}
      </Box>
    );
  }

  return (
    <Box>
      <ReviewStatusPage
        title="IRC Approved"
        desc="Your IRC has been approved."
      />
    </Box>
  );
};

export default ActiveIrc;
