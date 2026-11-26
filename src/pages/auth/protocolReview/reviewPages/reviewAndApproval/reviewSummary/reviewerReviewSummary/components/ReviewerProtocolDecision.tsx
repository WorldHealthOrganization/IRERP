import { PROTOCOL_REVIEW_STATUS } from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { RootState } from '@/redux/store';
import {
  ActionIcon,
  Box,
  Card,
  Collapse,
  Divider,
  Flex,
  Group,
  Stack,
  Text,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import useOverallComment from '@pages/auth/protocolReview/hooks/useOverallComment';
import useProtocolActiveReview from '@pages/auth/protocolReview/hooks/useProtocolActiveReview';
import useProtocolComments from '@pages/auth/protocolReview/hooks/useProtocolComments';
import { IconChevronDown, IconChevronUp } from '@tabler/icons-react';
import { isEmptyArray } from '@utils/array.utils';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import MyComments from '../../components/myComments';
import ReviewerDecisionBadge from '../../components/protocolReviewers/components/ReviewerDecisionBadge';
import ReviewerOverallComment from '../../components/ReviewerOverallComment';

export default function ReviewerProtocolDecision() {
  const [secretaryMgmtOpened, { toggle }] = useDisclosure(true);
  const userId = useSelector((state: RootState) => state.user.profile?.id);
  const [activeReview] = useProtocolActiveReview();
  const isSubmitted = activeReview?.status === PROTOCOL_REVIEW_STATUS.COMPLETED;
  const { id } = useParams<ProtocolReviewParams>();

  const [overallComments] = useOverallComment(userId as ID);

  const filters = `created_by=${userId}`;
  const [comments] = useProtocolComments(id as ID, {
    filters,
  });

  if (isEmptyArray(comments) && isEmptyArray(overallComments)) {
    return;
  }

  return (
    <>
      <Card withBorder radioGroup="lg" radius="xl">
        <Card.Section inheritPadding pt="md" pb={0}>
          <Flex justify="space-between" onClick={toggle}>
            <Box>
              <Text fw={500}>Protocol Decision</Text>
              <Text fz="caption_m" c="dimmed">
                {isSubmitted
                  ? 'Your review for this protocol has been successfully submitted. The details of your decision and comments are displayed below for your reference.'
                  : 'Your comments so far are displayed below. Submit your review when you have finished.'}
              </Text>
            </Box>
            <Group>
              {isSubmitted && <ReviewerDecisionBadge reviewer={activeReview} />}
              <ActionIcon variant="subtle">
                {secretaryMgmtOpened ? <IconChevronUp /> : <IconChevronDown />}
              </ActionIcon>
            </Group>
          </Flex>
        </Card.Section>
        <Collapse in={secretaryMgmtOpened}>
          <Divider mt="md" />
          <Stack>
            <MyComments />
            <ReviewerOverallComment showDivider createrId={userId as ID} />
          </Stack>
        </Collapse>
      </Card>
    </>
  );
}
