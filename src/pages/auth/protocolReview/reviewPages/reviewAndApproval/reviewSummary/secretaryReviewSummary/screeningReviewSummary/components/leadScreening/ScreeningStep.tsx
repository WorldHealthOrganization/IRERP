import RelativeDate from '@components/RelativeDate';
import useTranslation from '@hooks/useTranslation';
import { Button, Group, Stack, Text } from '@mantine/core';
import { handleOpenAssignSecretaryModal } from '@pages/auth/protocolReview/reviewPages/components/assignAsistantSecretary/components/AssignSecretaryModal';
import { IconPlus } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import WorkflowStep, {
  WORKFLOW,
} from '../../../../components/workflow/WorkflowStep';
import { SCREENING, SCREENING_STEP_IDS } from '../../constants';
import { TLeadScreening } from '../../hooks/useLeadScreening';
import ResubmittedNote from '../ResubmittedNote';
import ScreeningRoundBadge from '../ScreeningRoundBadge';

function ScreeningChoice({
  canDelegate,
  onScreenYourself,
}: {
  canDelegate: boolean;
  onScreenYourself: () => void;
}) {
  const { t } = useTranslation();
  return (
    <Stack gap="sm">
      <Text fz="caption_l">
        {t(
          `${SCREENING}.screening.${canDelegate ? 'chooseWithDelegate' : 'choose'}`,
        )}
      </Text>
      <Group gap="sm">
        <Button fw={500} fz="body_s" onClick={onScreenYourself}>
          {t(`${SCREENING}.actions.screenYourself`)}
        </Button>
        {canDelegate && (
          <Button
            fw={500}
            fz="body_s"
            variant="default"
            leftSection={<IconPlus size={16} />}
            onClick={() => handleOpenAssignSecretaryModal()}
          >
            {t(`${SCREENING}.actions.assignAssistant`)}
          </Button>
        )}
      </Group>
    </Stack>
  );
}

export default function ScreeningStep({
  screening,
}: {
  screening: TLeadScreening;
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const {
    review,
    isResubmitted,
    round,
    assistant,
    assistantDone,
    screenedByLead,
    canDelegate,
    isPureSecretaryRole,
    protocolReviewRoute,
    stateOf,
  } = screening;

  const screeningKey = (key: string) =>
    isResubmitted
      ? `${SCREENING}.screening.resubmitted.${key}`
      : `${SCREENING}.screening.${key}`;
  const assistantLine = assistant
    ? t(screeningKey(assistantDone ? 'doneBy' : 'by'), {
        name: assistant.reviewer_name,
        round,
      })
    : '';
  const summary = assistant
    ? assistantLine
    : t(screeningKey(screenedByLead ? 'byYou' : 'notStarted'), { round });

  return (
    <WorkflowStep
      id={SCREENING_STEP_IDS.screening}
      number={2}
      title={t(`${SCREENING}.steps.screening`)}
      state={stateOf('screening')}
      summary={summary}
      badge={isResubmitted && <ScreeningRoundBadge round={round} />}
    >
      <Stack gap="md">
        {isResubmitted && (
          <ResubmittedNote
            message={t(`${SCREENING}.screening.resubmitted.note`, { round })}
            resubmittedAt={review?.resubmission?.resubmitted_at}
          />
        )}
        {assistant ? (
          <Group gap="xs">
            <Text fz="caption_l">{assistantLine}</Text>
            {assistantDone && assistant.review_submitted_date ? (
              <RelativeDate
                date={assistant.review_submitted_date}
                fz="caption_l"
                c="dimmed"
              />
            ) : (
              assistant.deadline && (
                <RelativeDate
                  date={assistant.deadline}
                  prefix={t(`${WORKFLOW}.reviews.due`)}
                  fz="caption_l"
                  c="dimmed"
                />
              )
            )}
          </Group>
        ) : (
          isPureSecretaryRole && (
            <ScreeningChoice
              canDelegate={canDelegate}
              onScreenYourself={() => navigate(protocolReviewRoute)}
            />
          )
        )}
      </Stack>
    </WorkflowStep>
  );
}
