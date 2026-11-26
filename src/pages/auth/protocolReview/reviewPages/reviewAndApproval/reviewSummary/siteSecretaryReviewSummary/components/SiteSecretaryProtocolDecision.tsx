import { RootState } from '@/redux/store';
import {
  ActionIcon,
  Box,
  Card,
  Collapse,
  Divider,
  Flex,
  Group,
  Text,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import useProtocolActiveReview from '@pages/auth/protocolReview/hooks/useProtocolActiveReview';
import { IconChevronDown, IconChevronUp } from '@tabler/icons-react';
import { useSelector } from 'react-redux';
import ReviewerDecisionBadge from '../../components/protocolReviewers/components/ReviewerDecisionBadge';
import ReviewerOverallComment from '../../components/ReviewerOverallComment';

export default function ReviewerProtocolDecision() {
  const [secretaryMgmtOpened, { toggle }] = useDisclosure(true);
  const userId = useSelector((state: RootState) => state.user.profile?.id);
  const [activeReview] = useProtocolActiveReview();

  return (
    <>
      <Card withBorder radioGroup="lg" radius="xl">
        <Card.Section inheritPadding pt="md" pb={0}>
          <Flex justify="space-between" onClick={toggle}>
            <Box>
              <Text fw={500}>Protocol Decision</Text>
              <Text fz="caption_m" c="dimmed">
                Your review for this protocol has been successfully submitted.
                The details of your decision and comments are displayed below
                for your reference.
              </Text>
            </Box>
            <Group>
              <ReviewerDecisionBadge reviewer={activeReview} />
              <ActionIcon variant="subtle">
                {secretaryMgmtOpened ? <IconChevronUp /> : <IconChevronDown />}
              </ActionIcon>
            </Group>
          </Flex>
        </Card.Section>
        <Collapse in={secretaryMgmtOpened}>
          <Divider my="md" />
          <ReviewerOverallComment createrId={userId as ID} />
        </Collapse>
      </Card>
    </>
  );
}
