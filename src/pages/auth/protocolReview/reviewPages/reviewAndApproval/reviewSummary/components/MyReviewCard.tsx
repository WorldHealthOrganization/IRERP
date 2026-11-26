import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { RootState } from '@/redux/store';
import Translation from '@components/Translation';
import {
  ActionIcon,
  Box,
  Card,
  Collapse,
  Flex,
  Group,
  rem,
  Stack,
  Text,
  ThemeIcon,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import CommentListSkeleton from '@pages/auth/protocolReview/components/protocolReviewSkeletons.tsx/reviewAndApprovalSkeletons.tsx/CommentListSkeleton';
import useProtocolComments from '@pages/auth/protocolReview/hooks/useProtocolComments';
import CommentList from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/components/CommentList';
import {
  IconChevronDown,
  IconChevronUp,
  IconMessageCircle,
  IconReportSearch,
} from '@tabler/icons-react';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import ReviewerOverallComment from './ReviewerOverallComment';

export default function MyReviewCard() {
  const { id } = useParams<ProtocolReviewParams>();
  const userId = useSelector((state: RootState) => state.user.profile?.id);
  const filters = `created_by=${userId}`;
  const [comments, { isLoading }] = useProtocolComments(id as ID, {
    filters,
  });

  const [opened, { toggle }] = useDisclosure(true);

  return (
    <Card my={rem(16)} withBorder radius="xl" shadow="xs" p={0}>
      <Card.Section
        inheritPadding
        pt={rem(24)}
        px={rem(24)}
        pb={rem(12)}
        onClick={toggle}
        className="cursor-pointer hover:bg-[var(--mantine-color-gray-0)] transition-colors"
        bg="gray.0"
      >
        <Flex justify="space-between" align="center">
          <Group gap={rem(12)}>
            <ThemeIcon variant="light" color="blue.7" radius="md" size="lg">
              <IconReportSearch size={22} />
            </ThemeIcon>
            <Stack gap={0}>
              <Text fz="body_s" fw={500}>
                My Review Summary
              </Text>
              <Text fz="caption_m" c="dimmed">
                Review your section-wise comments and overall summary
              </Text>
            </Stack>
          </Group>
          <ActionIcon variant="subtle" color="gray" size="lg">
            {opened ? (
              <IconChevronUp size={24} />
            ) : (
              <IconChevronDown size={24} />
            )}
          </ActionIcon>
        </Flex>
      </Card.Section>

      <Collapse in={opened}>
        <Box p={rem(16)}>
          <Stack gap={rem(24)}>
            {/* Section Comments */}
            <Stack gap={rem(12)}>
              <Group gap={rem(8)}>
                <ThemeIcon variant="transparent" color="blue.7" size="sm">
                  <IconMessageCircle size={18} />
                </ThemeIcon>
                <Text fw={600} fz="caption_l" c="gray.8">
                  <Translation tkey="protocolReview.tabs.review.tabs.reviewSummary.myComments.title" />
                </Text>
              </Group>

              {isLoading ? (
                <CommentListSkeleton />
              ) : (
                <CommentList data={comments} />
              )}
            </Stack>

            <ReviewerOverallComment
              createrId={userId as ID}
              showDivider={true}
            />
          </Stack>
        </Box>
      </Collapse>
    </Card>
  );
}
