import { PROTOCOL_REVIEW_TYPES } from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import {
  ActionIcon,
  Card,
  Collapse,
  Flex,
  rem,
  Stack,
  Text,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { IconChevronDown, IconChevronUp } from '@tabler/icons-react';
import { useParams } from 'react-router-dom';
import ProtocolAssignee from '../../../components/protocolAssignee';
import SiteSecretaryReviewer from '../secretaryReviewSummary/underReviewApprovalReviewSummary/underReviewApprovalContent/components/SiteSecretaryReviewer';
import AssistantSecretary from './assistantSecretary';
import Reviewers from './reviewers';

export default function ProtocolReviewPanel({
  defaultOpen = true,
}: {
  defaultOpen?: boolean;
}) {
  const { id } = useParams<ProtocolReviewParams>();
  const [reviewPanelOpened, { toggle }] = useDisclosure(defaultOpen);
  const { reviewType } = useProtocolReviewUtils({
    protocolId: id,
  });

  const isProtocolExpeditedOrFullBoardReview = [
    PROTOCOL_REVIEW_TYPES.EXPEDITED_REVIEW,
    PROTOCOL_REVIEW_TYPES.FULL_BOARD_REVIEW,
  ].includes(reviewType);

  return (
    <Card
      withBorder
      radius="xl"
      shadow="xs"
      p={0}
      id="review-panel"
      style={{ scrollMarginTop: 80 }}
    >
      <Card.Section
        inheritPadding
        pt={rem(24)}
        px={rem(24)}
        pb={rem(12)}
        onClick={toggle}
        className="cursor-pointer hover:bg-[var(--mantine-color-gray-0)] transition-colors"
        bg="gray.0"
      >
        <Flex justify="space-between">
          <Stack gap={0}>
            <Text fw={500}>Review Panel</Text>
            <Text fz="caption_m" c="dimmed">
              Review and approval panel
            </Text>
          </Stack>
          <ActionIcon variant="subtle">
            {reviewPanelOpened ? <IconChevronUp /> : <IconChevronDown />}
          </ActionIcon>
        </Flex>
      </Card.Section>
      <Collapse in={reviewPanelOpened}>
        <Stack p="md">
          <ProtocolAssignee designType="card" />
          <AssistantSecretary />
          <SiteSecretaryReviewer />
          {isProtocolExpeditedOrFullBoardReview && <Reviewers />}
        </Stack>
      </Collapse>
    </Card>
  );
}
