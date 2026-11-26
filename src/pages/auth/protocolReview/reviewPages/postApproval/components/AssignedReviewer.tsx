import { ROLES } from '@/constants/protocols';
import ProfileAvatar from '@components/profile/viewProfile';
import {
  Badge,
  Flex,
  Group,
  Paper,
  Stack,
  Text,
  ThemeIcon,
} from '@mantine/core';
import useRole from '@pages/auth/protocolReview/hooks/useRole';
import { IconCalendar } from '@tabler/icons-react';
import normalizeCamelCase from '@utils/normalizeCamelCase';
import dayjs from 'dayjs';
import {
  PostApprovalReport,
  PostApprovalReviewer,
} from '../protocolPostApproval.interface';
import ReviewerFeedback from './ReviewerFeedback';

interface AssignedReviewerProps {
  reviewer: PostApprovalReviewer;
  reportData: PostApprovalReport;
}

export default function AssignedReviewer({
  reviewer,
  reportData,
}: AssignedReviewerProps) {
  const [currentRole] = useRole();
  const dateFormat = import.meta.env.VITE_DATE_FORMAT;

  return (
    <Paper radius="md" bg="gray.0">
      <Stack p="sm">
        <Flex justify="space-between" align="start">
          <ProfileAvatar
            radius="full"
            userId={reviewer.id}
            name={reviewer.reviewer.fullname}
            detailsSlot={
              <Group gap={4}>
                <Text fz="caption_m" c="dimmed">
                  Reviewer
                </Text>
                {reviewer.reviewer?.is_external && (
                  <Text fz="caption_m" c="dimmed">
                    (External)
                  </Text>
                )}
              </Group>
            }
            additionalNameElement={
              <>
                {reviewer?.status && (
                  <Badge
                    fz="caption_m"
                    radius="lg"
                    tt="none"
                    ta="center"
                    fw={500}
                    c={reviewer.status === 'completed' ? 'green.9' : 'orange.9'}
                    variant="filled"
                    bg={
                      reviewer.status === 'completed' ? 'green.1' : 'orange.1'
                    }
                  >
                    {normalizeCamelCase(reviewer.status)}
                  </Badge>
                )}
              </>
            }
            src={reviewer.reviewer.image}
            disabled
          />
          <Group gap={4}>
            <ThemeIcon
              size="xs"
              fz="caption_m"
              c="dimmed"
              variant="transparent"
            >
              <IconCalendar size={14} />
            </ThemeIcon>
            <Text fz="caption_m" c="dimmed">
              {dayjs(reviewer.created_at).format(dateFormat)}
            </Text>
          </Group>
        </Flex>
        {reviewer?.status === 'reviewing' && currentRole === ROLES.REVIEWER && (
          <ReviewerFeedback reviewer={reviewer} reportData={reportData} />
        )}
        {reviewer?.status === 'completed' && (
          <Text fz="caption_l" fw={500} c="dimmed">
            {reviewer.feedback}
          </Text>
        )}
      </Stack>
    </Paper>
  );
}
