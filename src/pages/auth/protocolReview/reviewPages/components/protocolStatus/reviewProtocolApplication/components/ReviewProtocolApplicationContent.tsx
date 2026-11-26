import {
  PROTOCOL_REVIEW_STATUS,
  PROTOCOL_REVIEWER_STATUS,
} from '@/constants/protocols';
import { rem, Text } from '@mantine/core';
import dayjs from 'dayjs';
import useProtocolActiveReview from '@pages/auth/protocolReview/hooks/useProtocolActiveReview';
import { t } from '@utils/translation';

export default function ProtocolStatusReviewProtocolApplicationContent() {
  const [invitedReviewerData] = useProtocolActiveReview();
  let description: string;

  // A submitted review reads as completed, whatever the invitation status
  if (invitedReviewerData?.status === PROTOCOL_REVIEW_STATUS.COMPLETED) {
    return (
      <Text ta="center" c="gray" fw={400} fz="body_s" w="30vw" mb={rem(8)}>
        {t('protocolReview.statusPage.reviewApplication.completedDesc', {
          date: invitedReviewerData?.review_submitted_date
            ? dayjs(invitedReviewerData.review_submitted_date).format(
                'MMM D, YYYY',
              )
            : '-',
        })}
      </Text>
    );
  }

  switch (invitedReviewerData?.reviewer_status) {
    case PROTOCOL_REVIEWER_STATUS.INVITED:
      description = t(
        'protocolReview.statusPage.reviewApplication.invitedDesc',
      );
      break;

    case PROTOCOL_REVIEWER_STATUS.ACCEPTED:
      description = t(
        'protocolReview.statusPage.reviewApplication.acceptedDesc',
      );
      break;

    default:
      description = '';
      break;
  }

  return (
    <>
      <Text ta="center" c="gray" fw={400} fz="body_s" w="30vw" mb={rem(8)}>
        {description}
      </Text>
    </>
  );
}
