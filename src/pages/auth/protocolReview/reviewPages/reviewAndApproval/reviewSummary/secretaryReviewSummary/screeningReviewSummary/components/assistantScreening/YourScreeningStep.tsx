import useTranslation from '@hooks/useTranslation';
import { Stack } from '@mantine/core';
import OverallComment from '../../../../../components/OverallComment';
import DecisionFlaggedComments from '../../../../components/workflow/DecisionFlaggedComments';
import WorkflowStep from '../../../../components/workflow/WorkflowStep';
import { SCREENING } from '../../constants';
import { TAssistantScreening } from '../../hooks/useAssistantScreening';
import ScreeningAssistantSecretaryProtocolActions from '../assistantSecretaryProtocolActions';
import ResubmittedNote from '../ResubmittedNote';
import ScreeningRoundBadge from '../ScreeningRoundBadge';
import ScreeningCommentCount from './ScreeningCommentCount';

export default function YourScreeningStep({
  screening,
}: {
  screening: TAssistantScreening;
}) {
  const { t } = useTranslation();
  const {
    isAssigned,
    isSubmitted,
    canAct,
    isResubmitted,
    round,
    since,
    commentCount,
    roundCount,
    overall,
    isEarlierOverall,
    openFlagged,
    submittedOn,
  } = screening;

  const commentLine = isResubmitted
    ? t(`${SCREENING}.assistant.roundCommentCount`, {
        count: roundCount,
        round,
      })
    : t(`${SCREENING}.assistant.commentCount`, { count: commentCount });

  return (
    <WorkflowStep
      id="your-screening"
      number={1}
      title={t(`${SCREENING}.steps.yourScreening`)}
      state={isSubmitted ? 'done' : isAssigned ? 'current' : 'upcoming'}
      summary={
        isSubmitted
          ? t(`${SCREENING}.assistant.submittedShort`, { date: submittedOn })
          : commentLine
      }
      badge={isResubmitted && <ScreeningRoundBadge round={round} />}
    >
      <Stack gap="md">
        {isResubmitted && (
          <ResubmittedNote
            message={t(`${SCREENING}.assistant.resubmittedNote`, { round })}
            resubmittedAt={since}
          />
        )}

        <ScreeningCommentCount
          screening={screening}
          commentLine={commentLine}
        />

        {overall && (
          <OverallComment
            data={overall}
            title={t(
              `${SCREENING}.assistant.${
                isEarlierOverall ? 'earlierOverallComment' : 'overallComment'
              }`,
            )}
            styleProps={{
              containerProps: {
                opacity: isEarlierOverall ? 0.75 : 1,
                'data-testid': isEarlierOverall
                  ? 'earlier-overall-comment'
                  : 'overall-comment',
              },
            }}
          />
        )}

        {canAct && (
          <>
            <DecisionFlaggedComments count={openFlagged} />
            <ScreeningAssistantSecretaryProtocolActions />
          </>
        )}
      </Stack>
    </WorkflowStep>
  );
}
