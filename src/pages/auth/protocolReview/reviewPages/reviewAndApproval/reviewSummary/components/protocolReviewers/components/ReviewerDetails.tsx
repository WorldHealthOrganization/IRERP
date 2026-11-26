import { PROTOCOL_REVIEWER_STATUS } from '@/constants/protocols';
import { IProtocolReviewer } from '@/interface/protocol.interface';
import Translation from '@components/Translation';
import { Divider, rem, Stack, Text } from '@mantine/core';
import ReviewerOverallComment from '../../ReviewerOverallComment';
import ViewCommentsLink from './ViewCommentsLink';

export default function ReviewerDetails({
  data,
  displayComment = true,
}: {
  data: IProtocolReviewer;
  displayComment?: boolean;
}) {
  return (
    <>
      <Divider my={rem(8)} />
      <Stack gap={0}>
        <Stack gap={0}>
          <Text fz="caption_l" fw={400} c="dimmed">
            <Translation tkey="protocolReview.tabs.review.tabs.reviewSummary.reviewer.remarksLabel" />
          </Text>
          <Text fz="caption_l" fw={400}>
            {data?.assign_remarks || '-'}
          </Text>
        </Stack>
      </Stack>
      {data?.reviewer_status === PROTOCOL_REVIEWER_STATUS.DECLINED &&
        !!data?.reviewer_comment && (
          <Stack gap={rem(4)}>
            <Text fz="caption_l" fw={400} c="dimmed">
              <Translation tkey="protocolReview.tabs.review.tabs.reviewSummary.reviewer.declineReasonLabel" />
            </Text>
            <Text fz="caption_l" fw={400}>
              {data?.reviewer_comment}
            </Text>
          </Stack>
        )}
      {displayComment && <ViewCommentsLink reviewerName={data.reviewer_name} />}
      <ReviewerOverallComment createrId={data.reviewer} />
    </>
  );
}
