import {
  PROTOCOL_DECISION_TYPES,
  PROTOCOL_REVIEW_TYPES,
  PROTOCOL_STAGES,
} from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import useProtocolReview from '@/queries/protocolQuery';
import FormElements from '@components/Form/Elements';
import Translation from '@components/Translation';
import useTranslation from '@hooks/useTranslation';
import { Button, Card, Group, rem, Stack, Text } from '@mantine/core';
import useProtocolComments from '@pages/auth/protocolReview/hooks/useProtocolComments';
import { IconArrowRight, IconInfoCircle } from '@tabler/icons-react';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { useLocalStorage } from '@mantine/hooks';
import { useParams } from 'react-router-dom';
import useReviewSummary from '../../hooks/useReviewSummary';
import { handleOpenForwardToSubmitterModal } from '../../secretaryReviewSummary/screeningReviewSummary/components/secretaryProtocolActions/components/ForwardToSubmitterModal';
import DecisionLetter from './components/DecisionLetter';
import { handleOpenForwardChairmanToLSModal } from './components/ForwardChairmanToLSModal';
import { handleOpenForwardToChairmanModal } from './components/ForwardToChairmanModal';
import { handleOpenProtocolApproveModal } from './components/ProtocolApproveModal';
import { handleOpenProtocolDeclineModal } from './components/ProtocolDeclineModal';

export default function ProtocolDecision({
  hideTitle = false,
}: {
  hideTitle?: boolean;
} = {}) {
  const { t } = useTranslation();
  const { id } = useParams<ProtocolReviewParams>();
  const { stage, isChairman, hasDraftedDecisionLetter } = useReviewSummary();
  const [protocolData] = useProtocolReview({
    protocolId: id as ID,
  });
  // The choice survives a reload; the key changes with each submission stage
  const [storedDecision, setDecision] = useLocalStorage<
    PROTOCOL_DECISION_TYPES | undefined
  >({
    key: `protocol-decision-${id}-${stage}-${protocolData?.summary?.submission_date ?? ''}`,
    defaultValue: undefined,
    getInitialValueInEffect: false,
  });
  const protocolDecisionOptions = Object.values(PROTOCOL_DECISION_TYPES).map(
    (item) => ({ value: item, label: normalizeSnakeCase(item) }),
  );
  const isChairmanReviewStage = stage === PROTOCOL_STAGES.UNDER_CHAIRMAN_REVIEW;
  const chairmanHasCOI = !!protocolData?.coi?.chairman_has_coi;
  // const isExemptFromReview =
  //   protocolData?.review_and_approval?.review_type ===
  //   PROTOCOL_REVIEW_TYPES.EXEMPT_FROM_REVIEW;

  // useEffect(() => {
  //   if (protocolData?.review_and_approval?.review_type && isExemptFromReview) {
  //     setDecision(PROTOCOL_DECISION_TYPES.APPROVED);
  //   }
  // }, [isLoading, isPending]);

  const [comments, { isLoading: commentsLoading }] = useProtocolComments(
    id as ID,
    {
      filters: 'is_actionable=true',
    },
  );

  // Open flagged comments must be resolved first: Approved stays in the list,
  // disabled, with a note under the field saying why
  const isApproveBlocked =
    comments.length > 0 &&
    comments.some((tab) => tab.comments.some((c) => !c.is_resolved));
  const newDecisionOptions =
    // ! Restore this for exempt from review
    // isExemptFromReview
    //   ? protocolDecisionOptions.filter(
    //       (item) => item.value === PROTOCOL_DECISION_TYPES.APPROVED,
    //     )
    //   :
    comments.length > 0
      ? protocolDecisionOptions.map((item) => ({
          ...item,
          disabled:
            isApproveBlocked && item.value === PROTOCOL_DECISION_TYPES.APPROVED,
        }))
      : stage === PROTOCOL_STAGES.UNDER_CHAIRMAN_REVIEW &&
          protocolData?.review_and_approval?.review_type ===
            PROTOCOL_REVIEW_TYPES.FULL_BOARD_REVIEW
        ? protocolDecisionOptions.filter(
            (item) =>
              item.value !== PROTOCOL_DECISION_TYPES.MAJOR_REVISION &&
              item.value !== PROTOCOL_DECISION_TYPES.MINOR_REVISION,
          )
        : protocolDecisionOptions;

  // Only keep a remembered choice that is still allowed; a drafted or uploaded
  // letter only exists on the approval path, so it implies "Approved"
  const isAllowed = (value?: PROTOCOL_DECISION_TYPES) =>
    !!value &&
    !(isApproveBlocked && value === PROTOCOL_DECISION_TYPES.APPROVED) &&
    newDecisionOptions.some((item) => item.value === value);

  const decision = isAllowed(storedDecision)
    ? storedDecision
    : hasDraftedDecisionLetter && isAllowed(PROTOCOL_DECISION_TYPES.APPROVED)
      ? PROTOCOL_DECISION_TYPES.APPROVED
      : undefined;

  return (
    <Stack>
      <Stack gap={rem(4)}>
        {!hideTitle && (
          <Text fz="body_m" fw={500}>
            {t('protocolReview.tabs.review.tabs.reviewSummary.decision.title')}
          </Text>
        )}
        <Card radius="xl" bg="gray.0">
          <Stack gap={rem(24)}>
            <FormElements
              type="select"
              id="decision"
              data={newDecisionOptions}
              loading={commentsLoading}
              w="40%"
              allowDeselect={false}
              label={t(
                'protocolReview.tabs.review.tabs.reviewSummary.decision.inputs.decision.label',
              )}
              placeholder={t(
                'protocolReview.tabs.review.tabs.reviewSummary.decision.inputs.decision.placeholder',
              )}
              // @ts-expect-error fix later
              onChange={(v: PROTOCOL_DECISION_TYPES) => setDecision(v)}
              value={decision ?? null}
            />
            {isApproveBlocked && (
              <Group
                gap={rem(6)}
                wrap="nowrap"
                mt={rem(-16)}
                data-testid="approve-disabled-note"
              >
                <IconInfoCircle
                  size={16}
                  color="var(--mantine-color-gray-6)"
                  style={{ flexShrink: 0 }}
                />
                <Text fz="caption_l" c="dimmed">
                  {t(
                    'protocolReview.tabs.review.tabs.reviewSummary.decision.approveNeedsResolved',
                  )}
                </Text>
              </Group>
            )}
            {(decision === PROTOCOL_DECISION_TYPES.APPROVED ||
              stage === PROTOCOL_STAGES.UNDER_CHAIRMAN_REVIEW) && (
              <DecisionLetter />
            )}
          </Stack>
        </Card>
      </Stack>
      {[
        PROTOCOL_DECISION_TYPES.MAJOR_REVISION,
        PROTOCOL_DECISION_TYPES.MINOR_REVISION,
      ].includes(decision as PROTOCOL_DECISION_TYPES) && (
        <>
          <Button
            variant="filled"
            w="fit-content"
            fw={500}
            fz="body_s"
            rightSection={<IconArrowRight size={16} stroke={2} />}
            type="button"
            onClick={() =>
              isChairman
                ? handleOpenForwardChairmanToLSModal(decision)
                : handleOpenForwardToSubmitterModal(decision)
            }
          >
            <Translation
              tkey={
                isChairman
                  ? 'protocolReview.tabs.review.actions.forwardToLS'
                  : 'protocolReview.tabs.review.actions.forwardToSubmitter'
              }
            />
          </Button>
        </>
      )}
      {decision === PROTOCOL_DECISION_TYPES.APPROVED &&
        (!!protocolData?.about?.decision_letter ||
          !!protocolData?.about?.decision_letter_file) && (
          <Group>
            {!isChairmanReviewStage && !chairmanHasCOI && (
              <Button
                variant="default"
                w="fit-content"
                fw={500}
                fz="body_s"
                type="button"
                className="shadow-sm"
                onClick={() => handleOpenForwardToChairmanModal()}
              >
                <Translation tkey="protocolReview.tabs.review.tabs.reviewSummary.decision.forwardToChairmanButtonLabel" />
              </Button>
            )}
            <Button
              variant="filled"
              w="fit-content"
              fw={500}
              fz="body_s"
              type="button"
              onClick={() => handleOpenProtocolApproveModal()}
            >
              <Translation tkey="protocolReview.tabs.review.tabs.reviewSummary.decision.approveButtonLabel" />
            </Button>
          </Group>
        )}
      {decision === PROTOCOL_DECISION_TYPES.DECLINE && (
        <Button
          variant="filled"
          w="fit-content"
          fw={500}
          fz="body_s"
          bg="red.7"
          type="button"
          onClick={() => handleOpenProtocolDeclineModal()}
        >
          {t(
            'protocolReview.tabs.review.tabs.reviewSummary.decision.declineButtonLabel',
          )}
        </Button>
      )}
    </Stack>
  );
}
