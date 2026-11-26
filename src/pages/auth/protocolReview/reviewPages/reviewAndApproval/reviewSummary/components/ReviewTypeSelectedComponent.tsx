import { ProtocolReviewParams } from '@/interface/protocol.interface';
import useProtocolReview from '@/queries/protocolQuery';
import Translation from '@components/Translation';
import {
  Button,
  Card,
  Collapse,
  Flex,
  rem,
  Stack,
  Text,
  ThemeIcon,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconInfoCircle, IconLock, IconPencil } from '@tabler/icons-react';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import useReviewSummary from '../hooks/useReviewSummary';
import SelectProtocolReviewTypeForm from '../secretaryReviewSummary/underReviewApprovalReviewSummary/components/ReviewTypeFields';

export default function ReviewTypeSelectedComponent() {
  const { id } = useParams<ProtocolReviewParams>();
  const [protocolData] = useProtocolReview({
    protocolId: id as ID,
  });
  const {
    isAdminSecretaryRole,
    canChangeReviewType,
    isMeetingScheduled,
    hasDraftedDecisionLetter,
    hasFlaggedComments,
    isAssignedReviewerCompletedReview,
  } = useReviewSummary();
  const [editOpened, { toggle, close }] = useDisclosure(false);

  const initialValues = useMemo(
    () => ({
      review_type: protocolData?.about?.review_type,
      review_justification: protocolData?.about?.review_justification
        ? String(protocolData?.about?.review_justification)
        : null,
      other_justification: protocolData?.about?.other_justification ?? '',
    }),
    [
      protocolData?.about?.review_type,
      protocolData?.about?.review_justification,
      protocolData?.about?.other_justification,
    ],
  );

  const canEdit = isAdminSecretaryRole;
  // Locked while the protocol waits for its meeting; it unlocks once the meeting is completed
  const isHardLocked = isMeetingScheduled || hasDraftedDecisionLetter;

  const lockNote = !canEdit
    ? null
    : isHardLocked
      ? isMeetingScheduled && hasDraftedDecisionLetter
        ? 'lockedBoth'
        : isMeetingScheduled
          ? 'lockedMeetingScheduled'
          : 'lockedDecisionLetter'
      : hasFlaggedComments
        ? 'flaggedCommentsNotice'
        : !isAssignedReviewerCompletedReview
          ? 'lockedReviewersPending'
          : null;

  return (
    <Stack gap={rem(8)}>
      <Flex justify="space-between" align="flex-start" gap="sm">
        <Stack gap={rem(2)}>
          <Text fw={600} fz="body_s">
            {protocolData?.review_and_approval?.review_type
              ? normalizeSnakeCase(
                  protocolData?.review_and_approval?.review_type,
                )
              : '-'}
          </Text>
          {protocolData?.review_and_approval?.review_justification && (
            <Text fw={400} fz="caption_l" c="dimmed">
              {protocolData?.review_and_approval?.review_justification}
            </Text>
          )}
          {protocolData?.review_and_approval?.other_justification && (
            <Text fw={400} fz="caption_l" c="dimmed">
              {protocolData?.review_and_approval?.other_justification}
            </Text>
          )}
        </Stack>
        {canEdit && !isHardLocked && (
          <Button
            variant="light"
            size="xs"
            fw={500}
            fz="caption_l"
            type="button"
            disabled={hasFlaggedComments || !isAssignedReviewerCompletedReview}
            leftSection={<IconPencil size={14} stroke={1.5} />}
            onClick={toggle}
          >
            <Translation tkey="protocolReview.tabs.review.tabs.reviewSummary.reviewType.changeButtonLabel" />
          </Button>
        )}
      </Flex>

      {lockNote && (
        <Flex
          gap={rem(6)}
          align="flex-start"
          data-testid="review-type-lock-note"
        >
          <ThemeIcon variant="transparent" color="gray" size={16} mt={rem(2)}>
            {isHardLocked || lockNote === 'lockedReviewersPending' ? (
              <IconLock size={14} stroke={1.5} />
            ) : (
              <IconInfoCircle size={14} stroke={1.5} />
            )}
          </ThemeIcon>
          <Text fz="caption_l" c="dimmed">
            <Translation
              tkey={`protocolReview.tabs.review.tabs.reviewSummary.reviewType.${lockNote}`}
            />
          </Text>
        </Flex>
      )}

      {canEdit && canChangeReviewType && (
        <>
          <Text fz="caption_s" fw={400} c="dimmed">
            <Translation tkey="protocolReview.tabs.review.tabs.reviewSummary.reviewType.changeHint" />
          </Text>
          <Collapse in={editOpened}>
            <Card radius="xl" bg="gray.0" shadow="none" p={rem(16)}>
              <SelectProtocolReviewTypeForm
                initialValues={initialValues}
                onCancel={close}
                onSaved={close}
              />
            </Card>
          </Collapse>
        </>
      )}
    </Stack>
  );
}
