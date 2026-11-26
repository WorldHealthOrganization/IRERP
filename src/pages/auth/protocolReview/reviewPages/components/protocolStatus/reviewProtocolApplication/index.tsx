import initialSubmissionImage from '@/assets/ircReview/submission-review.png';
import { PROTOCOL_REVIEW_STATUS } from '@/constants/protocols';
import { Card, Image, rem, Stack, Text } from '@mantine/core';
import useProtocolActiveReview from '@pages/auth/protocolReview/hooks/useProtocolActiveReview';
import { t } from '@utils/translation';
import ProtocolStatusReviewProtocolApplicationAction from './components/ReviewProtocolApplicationAction';
import ReviewProtocolApplicationContent from './components/ReviewProtocolApplicationContent';

export default function ProtocolStatusReviewProtocolApplication() {
  const [activeReview] = useProtocolActiveReview();
  const isReviewCompleted =
    activeReview?.status === PROTOCOL_REVIEW_STATUS.COMPLETED;
  return (
    <>
      <Card py={rem(50)} radius="lg" shadow="none" bg="transparent">
        <Stack justify="center" align="center" py="lg" gap={rem(8)}>
          <Image
            src={initialSubmissionImage}
            alt="Initial Submission"
            h={90}
            w={90}
          />
          <Text
            fz="body_l"
            fw={500}
            ta="center"
            c={isReviewCompleted ? 'green.7' : 'orange.7'}
          >
            {t(
              isReviewCompleted
                ? 'protocolReview.statusPage.reviewApplication.completedTitle'
                : 'protocolReview.statusPage.reviewApplication.title',
            )}
          </Text>
          <ReviewProtocolApplicationContent />

          <ProtocolStatusReviewProtocolApplicationAction />
        </Stack>
      </Card>
    </>
  );
}
