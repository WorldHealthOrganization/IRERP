import {
  PROTOCOL_REVIEWER_ROLES,
  PROTOCOL_STAGES,
} from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import Translation from '@components/Translation';
import {
  Button,
  Card,
  Group,
  Progress,
  rem,
  Stack,
  Text,
  ThemeIcon,
  Tooltip,
} from '@mantine/core';
import useProtocolReviewer from '@pages/auth/protocolReview/hooks/useProtocolReviewer';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { handleAssignReviewerModal } from '@pages/auth/protocolReview/reviewPages/components/assignReviewer/modals/AssignReviewerModal';
import { IconPlus, IconUsers } from '@tabler/icons-react';
import { useParams } from 'react-router-dom';
import AssignReviewer from '../../../../components/assignReviewer';
import useReviewerAssignmentLock from '../../hooks/useReviewerAssignmentLock';
import NextStepHighlight from '../NextStepHighlight';
import ProtocolReviewers from '../protocolReviewers';
import { getReviewerState } from '../protocolReviewers/helpers/reviewerState';
import { MANAGEMENT } from '../ReviewSection';
import useTranslation from '@hooks/useTranslation';

export default function Reviewers() {
  const { id } = useParams<ProtocolReviewParams>();
  const [protocolReviewers] = useProtocolReviewer({
    filters: `reviewer_role=${PROTOCOL_REVIEWER_ROLES.REVIEWER}`,
  });
  const { stage, isPureSecretaryRole } = useProtocolReviewUtils({
    protocolId: id,
  });

  const { t } = useTranslation();
  const assignLock = useReviewerAssignmentLock(id);
  const states = protocolReviewers
    .map(getReviewerState)
    .filter((state) => state !== 'declined' && state !== 'removed');
  const completedCount = states.filter((s) => s === 'completed').length;
  const overdueCount = states.filter((s) => s === 'overdue').length;

  const reviewerAssignableCondition =
    [
      PROTOCOL_STAGES.INITIAL_SUBMISSION,
      PROTOCOL_STAGES.REVISED_RESUBMISSION,
    ].includes(stage) && isPureSecretaryRole;

  return (
    <>
      {!protocolReviewers.length && isPureSecretaryRole && (
        <NextStepHighlight steps={['assign_reviewers']}>
          <AssignReviewer
            disabledReason={assignLock.locked ? assignLock.reason : undefined}
          />
        </NextStepHighlight>
      )}
      {!!protocolReviewers.length && (
        <Card bg="gray.0" radius="xl" withBorder={false}>
          <Stack gap={rem(8)}>
            <Group justify="space-between">
              <Group gap={rem(4)}>
                <ThemeIcon variant="transparent" color="blue.7">
                  <IconUsers size={20} />
                </ThemeIcon>
                <Text className="flex gap-x-1  items-center" fw={500}>
                  <Translation tkey="protocolReview.tabs.review.tabs.reviewSummary.reviewer.title" />
                </Text>
              </Group>
              {reviewerAssignableCondition && (
                <NextStepHighlight
                  steps={['assign_reviewers', 'replace_declined']}
                >
                  <Tooltip
                    label={assignLock.reason}
                    disabled={!assignLock.locked}
                    multiline
                    w={240}
                  >
                    <Button
                      variant="default"
                      bg="white"
                      size="sm"
                      color="black"
                      rightSection={<IconPlus size={16} />}
                      w="fit-content"
                      // Looks disabled but keeps hover, so the tooltip can say why
                      data-disabled={assignLock.locked || undefined}
                      onClick={() =>
                        !assignLock.locked && handleAssignReviewerModal()
                      }
                      data-testid="panel-assign-reviewer"
                    >
                      Assign Reviewer
                    </Button>
                  </Tooltip>
                </NextStepHighlight>
              )}
            </Group>
            {states.length > 0 && (
              <Stack gap={rem(4)} data-testid="reviews-progress">
                <Group justify="space-between" gap="xs">
                  <Text fz="caption_l" fw={500}>
                    {t(`${MANAGEMENT}.reviewers.progress`, {
                      completed: completedCount,
                      total: states.length,
                    })}
                  </Text>
                  {overdueCount > 0 && (
                    <Text fz="caption_l" fw={600} c="red.7">
                      {t(`${MANAGEMENT}.reviewers.overdue`, {
                        count: overdueCount,
                      })}
                    </Text>
                  )}
                </Group>
                <Progress.Root size="sm" radius="xl">
                  <Progress.Section
                    value={(completedCount / states.length) * 100}
                    color="green"
                  />
                  <Progress.Section
                    value={(overdueCount / states.length) * 100}
                    color="red"
                  />
                </Progress.Root>
              </Stack>
            )}
            <ProtocolReviewers />
          </Stack>
        </Card>
      )}
    </>
  );
}
