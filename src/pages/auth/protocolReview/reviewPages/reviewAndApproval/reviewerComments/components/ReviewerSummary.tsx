import { IProtocolReviewer } from '@/interface/protocol.interface';
import useTranslation from '@hooks/useTranslation';
import {
  Badge,
  Box,
  Collapse,
  ColorSwatch,
  Group,
  Paper,
  rem,
  Stack,
  Text,
  UnstyledButton,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconChevronDown, IconChevronUp } from '@tabler/icons-react';
import { formatDate } from '@utils/date.utils';
import ReviewerProfileWrapper from '../../components/ReviewerProfileWrapper';
import ReviewerDetails from '../../reviewSummary/components/protocolReviewers/components/ReviewerDetails';
import ReviewerProfileAction from '../../reviewSummary/components/protocolReviewers/components/ReviewerProfileAction';
import { getReviewerState } from '../../reviewSummary/components/protocolReviewers/helpers/reviewerState';
import {
  isPastPerson,
  PastPersonDetail,
} from '../../reviewSummary/components/workflow/PastPeople';
import { WORKFLOW } from '../../reviewSummary/components/workflow/WorkflowStep';
import { REVIEWER_COMMENTS_PREFIX, REVIEWER_STATE_COLOR } from '../constants';

interface IReviewerSummaryProps {
  reviewer: IProtocolReviewer;
  color: string;
}

export default function ReviewerSummary({
  reviewer,
  color,
}: IReviewerSummaryProps) {
  const { t } = useTranslation();
  const [opened, { toggle }] = useDisclosure(false);
  const state = getReviewerState(reviewer);
  const isPast = isPastPerson(state);
  const date =
    state === 'completed' ? reviewer.review_submitted_date : reviewer.deadline;

  return (
    <Paper radius="md" p="sm" bg="gray.0" data-testid="reviewer-summary">
      <Group justify="space-between" gap="sm">
        <Group gap="xs">
          <ColorSwatch color={`var(--mantine-color-${color}-6)`} size={10} />
          <Text fz="caption_l" fw={500}>
            {reviewer.reviewer_name}
          </Text>
          <Badge
            variant="light"
            color={REVIEWER_STATE_COLOR[state]}
            tt="none"
            size="sm"
          >
            {t(`${WORKFLOW}.personState.${state}`)}
          </Badge>
          {!isPast && date && (
            <Text fz="caption_m" c="dimmed">
              {t(
                `${REVIEWER_COMMENTS_PREFIX}.${state === 'completed' ? 'submittedOn' : 'dueOn'}`,
                { date: formatDate(date) },
              )}
            </Text>
          )}
        </Group>
        <UnstyledButton onClick={toggle} data-testid="reviewer-details-toggle">
          <Group gap={4}>
            <Text fz="caption_l" fw={500} c="blue.7">
              {t(`${REVIEWER_COMMENTS_PREFIX}.details`)}
            </Text>
            {opened ? (
              <IconChevronUp size={14} color="var(--mantine-color-blue-7)" />
            ) : (
              <IconChevronDown size={14} color="var(--mantine-color-blue-7)" />
            )}
          </Group>
        </UnstyledButton>
      </Group>
      {isPast && (
        <Stack gap={2} mt={rem(4)}>
          <PastPersonDetail data={reviewer} />
        </Stack>
      )}
      <Collapse in={opened}>
        <Box pt="sm">
          <ReviewerProfileWrapper
            data={reviewer}
            profileAction={<ReviewerProfileAction data={reviewer} />}
          >
            <ReviewerDetails data={reviewer} displayComment={false} />
          </ReviewerProfileWrapper>
        </Box>
      </Collapse>
    </Paper>
  );
}
