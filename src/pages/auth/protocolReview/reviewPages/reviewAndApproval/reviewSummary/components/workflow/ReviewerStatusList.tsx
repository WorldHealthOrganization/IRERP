import {
  PROTOCOL_REVIEWER_ROLES,
  PROTOCOL_STAGES,
} from '@/constants/protocols';
import {
  IProtocolReviewer,
  ProtocolReviewParams,
} from '@/interface/protocol.interface';
import RelativeDate from '@components/RelativeDate';
import useTranslation from '@hooks/useTranslation';
import {
  Anchor,
  Avatar,
  Badge,
  Button,
  Group,
  Paper,
  Progress,
  rem,
  Stack,
  Text,
  Tooltip,
} from '@mantine/core';
import useIsLeadSecretary from '@pages/auth/protocolReview/hooks/useIsLeadSecretary';
import useProtocolReviewer from '@pages/auth/protocolReview/hooks/useProtocolReviewer';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { handleAssignReviewerModal } from '@pages/auth/protocolReview/reviewPages/components/assignReviewer/modals/AssignReviewerModal';
import { IconArrowRight, IconPlus } from '@tabler/icons-react';
import { useParams, useSearchParams } from 'react-router-dom';
import {
  REVIEW_TAB_PARAM,
  REVIEWER_COMMENTS_TAB,
} from '../../../reviewerComments/constants';
import {
  getReviewerState,
  TReviewerState,
} from '../protocolReviewers/helpers/reviewerState';
import useReviewerAssignmentLock from '../../hooks/useReviewerAssignmentLock';
import ReviewerProfileAction from '../protocolReviewers/components/ReviewerProfileAction';
import PastPeople from './PastPeople';
import { WORKFLOW } from './WorkflowStep';

const STATE_COLOR: Record<TReviewerState, string> = {
  invited: 'yellow',
  reviewing: 'blue',
  overdue: 'red',
  completed: 'green',
  declined: 'gray',
  removed: 'gray',
};

function ReviewerDate({
  data,
  state,
}: {
  data: IProtocolReviewer;
  state: TReviewerState;
}) {
  const { t } = useTranslation();
  if (state === 'completed' && data.review_submitted_date) {
    return (
      <RelativeDate
        date={data.review_submitted_date}
        prefix={t(`${WORKFLOW}.reviews.submitted`)}
        fz="caption_l"
        c="dimmed"
      />
    );
  }
  if ((state === 'reviewing' || state === 'overdue') && data.deadline) {
    return (
      <RelativeDate
        date={data.deadline}
        prefix={t(`${WORKFLOW}.reviews.due`)}
        fz="caption_l"
        fw={state === 'overdue' ? 500 : 400}
        c={state === 'overdue' ? 'red.7' : 'dimmed'}
      />
    );
  }
  return null;
}

export default function ReviewerStatusList({
  readOnly = false,
}: {
  readOnly?: boolean;
} = {}) {
  const { t } = useTranslation();
  const { id } = useParams<ProtocolReviewParams>();
  const [, setSearchParams] = useSearchParams();
  const [reviewers] = useProtocolReviewer({
    filters: `reviewer_role=${PROTOCOL_REVIEWER_ROLES.REVIEWER}`,
  });
  const { stage, isPureSecretaryRole } = useProtocolReviewUtils({
    protocolId: id,
  });
  const assignLock = useReviewerAssignmentLock(id);
  const isLeadSecretary = useIsLeadSecretary();

  const active = reviewers
    .map((data) => ({ data, state: getReviewerState(data) }))
    .filter(({ state }) => state !== 'declined' && state !== 'removed');
  const completed = active.filter(({ state }) => state === 'completed').length;
  const overdue = active.filter(({ state }) => state === 'overdue').length;
  const canAssign =
    isPureSecretaryRole &&
    isLeadSecretary &&
    [
      PROTOCOL_STAGES.INITIAL_SUBMISSION,
      PROTOCOL_STAGES.REVISED_RESUBMISSION,
    ].includes(stage);

  const openReviewersTab = () =>
    setSearchParams((params) => {
      params.set(REVIEW_TAB_PARAM, REVIEWER_COMMENTS_TAB);
      return params;
    });

  return (
    <Stack gap="md" data-testid="reviewer-status-list">
      {active.length > 0 ? (
        <>
          <Stack gap={rem(6)}>
            <Group justify="space-between">
              <Text fz="caption_l" fw={500}>
                {t(`${WORKFLOW}.reviews.progress`, {
                  completed,
                  total: active.length,
                })}
              </Text>
              {overdue > 0 && (
                <Text fz="caption_l" fw={500} c="red.7">
                  {t(`${WORKFLOW}.reviews.overdue`, { count: overdue })}
                </Text>
              )}
            </Group>
            <Progress.Root size="sm" radius="xl">
              <Progress.Section
                value={(completed / active.length) * 100}
                color="green"
              />
              <Progress.Section
                value={(overdue / active.length) * 100}
                color="red"
              />
            </Progress.Root>
          </Stack>
          <Stack gap="xs">
            {active.map(({ data, state }) => (
              <Paper
                key={data.id}
                radius="md"
                p="sm"
                withBorder
                data-testid="reviewer-status-row"
              >
                <Group justify="space-between" gap="sm">
                  <Group gap="sm" wrap="nowrap" style={{ minWidth: 0 }}>
                    <Avatar
                      name={data.reviewer_name}
                      color="initials"
                      radius="xl"
                      size={32}
                    />
                    <Text fz="caption_l" fw={500} truncate>
                      {data.reviewer_name}
                    </Text>
                  </Group>
                  <Group gap="md">
                    <ReviewerDate data={data} state={state} />
                    <Badge
                      variant="light"
                      color={STATE_COLOR[state]}
                      tt="none"
                      size="md"
                    >
                      {t(`${WORKFLOW}.personState.${state}`)}
                    </Badge>
                    {!readOnly && <ReviewerProfileAction data={data} />}
                  </Group>
                </Group>
              </Paper>
            ))}
          </Stack>
        </>
      ) : (
        <Text fz="caption_l" c="dimmed">
          {t(`${WORKFLOW}.reviews.none`)}
        </Text>
      )}
      <PastPeople reviewers={reviewers} />
      <Group justify="space-between">
        {canAssign ? (
          <Tooltip
            label={assignLock.reason}
            disabled={!assignLock.locked}
            multiline
            w={240}
          >
            <Button
              // Looks disabled but keeps hover, so the tooltip can say why
              data-disabled={assignLock.locked || undefined}
              fw={500}
              fz="body_s"
              variant={active.length ? 'default' : 'filled'}
              leftSection={<IconPlus size={16} />}
              onClick={() => !assignLock.locked && handleAssignReviewerModal()}
              data-testid="assign-reviewer"
            >
              {t(`${WORKFLOW}.reviews.assign`)}
            </Button>
          </Tooltip>
        ) : (
          <span />
        )}
        {reviewers.length > 0 && (
          <Anchor
            component="button"
            type="button"
            fz="caption_l"
            fw={500}
            onClick={openReviewersTab}
          >
            <Group gap={4} wrap="nowrap">
              {t(`${WORKFLOW}.reviews.manage`)} <IconArrowRight size={14} />
            </Group>
          </Anchor>
        )}
      </Group>
    </Stack>
  );
}
