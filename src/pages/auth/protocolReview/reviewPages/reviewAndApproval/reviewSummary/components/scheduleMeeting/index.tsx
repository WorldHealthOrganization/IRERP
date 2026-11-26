import { PROTOCOL_REVIEW_TYPES, PROTOCOL_STATUS } from '@/constants/protocols';
import {
  IMeetingOutcome,
  ProtocolReviewParams,
} from '@/interface/protocol.interface';
import useProtocolReview from '@/queries/protocolQuery';
import Translation from '@components/Translation';
import {
  Alert,
  Button,
  Card,
  Flex,
  Group,
  rem,
  Stack,
  Text,
  ThemeIcon,
} from '@mantine/core';
import {
  IconArrowBackUp,
  IconCalendarEvent,
  IconCalendarMinus,
  IconCircleCheck,
  IconClockHour4,
} from '@tabler/icons-react';
import RelativeDate from '@components/RelativeDate';
import useTranslation from '@hooks/useTranslation';
import { formatDate } from '@utils/date.utils';
import { useRolePermission } from '@utils/rolePermissions';
import { useParams } from 'react-router-dom';
import useReviewSummary from '../../hooks/useReviewSummary';
import { handleOpenForwardToSubmitterModal } from '../../secretaryReviewSummary/screeningReviewSummary/components/secretaryProtocolActions/components/ForwardToSubmitterModal';
import { handleOpenMeetingScheduleModal } from './components/MeetingScheduleModal';
import useUnmarkForMeeting from './hooks/useUnmarkForMeeting';
export default function ScheduleMeeting({
  hideTitle = false,
  readOnly = false,
}: {
  hideTitle?: boolean;
  readOnly?: boolean;
} = {}) {
  const { id } = useParams<ProtocolReviewParams>();
  const [protocolData] = useProtocolReview({
    protocolId: id as ID,
  });
  const {
    canMarkFullBoardMeeting,
    isReadyForMeetingMarking,
    isFullBoardMeetingCompleted,
    canManageDecisionLetter,
    isChairmanForwarded,
    isAdminSecretaryRole,
    status,
  } = useReviewSummary();
  const { openConfirm: openUnmarkConfirm, isPending: isUnmarking } =
    useUnmarkForMeeting(id as ID);
  const isAlreadyMeetingScheduled =
    !!protocolData.about.is_marked_for_meeting || false;
  // Added to a scheduled meeting; nobody is told until the secretary confirms it
  const openMeeting = protocolData?.review_and_approval?.open_meeting;
  const canManageMeeting = !!openMeeting?.can_manage;
  const isPendingConfirmation =
    canManageMeeting && !!openMeeting?.is_pending_for_protocol;
  const isInvitedOnly =
    !!openMeeting && !canManageMeeting && openMeeting.is_invited;
  const { checkPermission } = useRolePermission({
    ircId: protocolData?.about?.assigned_irc,
  });
  const isIRCSecretary = checkPermission(['secretary', 'secretary_admin']);
  const outcome = protocolData?.about?.meeting_outcome;
  const isOnScheduledMeeting =
    openMeeting?.status === 'scheduled' && !!openMeeting?.includes_protocol;
  const canMark = canMarkFullBoardMeeting && !readOnly;
  const canRemoveFromMeeting =
    isAdminSecretaryRole &&
    isIRCSecretary &&
    !readOnly &&
    isAlreadyMeetingScheduled &&
    !isOnScheduledMeeting;
  const canReturnToSubmitter =
    !readOnly &&
    isReadyForMeetingMarking &&
    canManageDecisionLetter &&
    !isChairmanForwarded &&
    status === PROTOCOL_STATUS.UNDER_REVIEW &&
    protocolData?.review_and_approval?.review_type ===
      PROTOCOL_REVIEW_TYPES.FULL_BOARD_REVIEW &&
    !protocolData?.about?.meeting_feedback;

  return (
    <Stack my={hideTitle ? 0 : rem(16)} gap={rem(8)}>
      {!hideTitle && (
        <Text fz="body_s" fw={500}>
          <Translation tkey="protocolReview.tabs.review.tabs.reviewSummary.meeting.title" />
        </Text>
      )}
      {isPendingConfirmation && openMeeting && (
        <Alert
          variant="light"
          color="orange"
          icon={<IconClockHour4 size={18} stroke={1.5} />}
        >
          <Translation
            tkey="protocolReview.tabs.review.tabs.reviewSummary.meeting.pendingConfirmation"
            options={{
              date: formatDate(openMeeting.meeting_date),
            }}
          />
        </Alert>
      )}
      {isInvitedOnly && openMeeting && (
        <Alert
          variant="light"
          color="blue"
          icon={<IconCalendarEvent size={18} stroke={1.5} />}
          data-testid="invited-meeting"
        >
          <Translation
            tkey="protocolReview.tabs.review.tabs.reviewSummary.meeting.invited"
            options={{ date: formatDate(openMeeting.meeting_date) }}
          />
          {openMeeting.location && (
            <Text fz="caption_l" c="dimmed">
              {openMeeting.location}
            </Text>
          )}
        </Alert>
      )}
      <Card
        shadow="none"
        radius="xl"
        bg={
          isAlreadyMeetingScheduled || isFullBoardMeetingCompleted
            ? 'green.0'
            : 'gray.0'
        }
      >
        <Flex direction="row" gap={rem(4)} justify="flex-start">
          {isAlreadyMeetingScheduled && (
            <ThemeIcon variant="transparent" color="green.7" size={24}>
              <IconCircleCheck stroke={1.5} />
            </ThemeIcon>
          )}
          <Stack gap={rem(8)}>
            <Stack gap={rem(4)}>
              <Text fz="body_s" fw={500}>
                <Translation
                  tkey={
                    isAlreadyMeetingScheduled
                      ? `protocolReview.tabs.review.tabs.reviewSummary.meeting.meetingScheduled`
                      : isFullBoardMeetingCompleted
                        ? `protocolReview.tabs.review.tabs.reviewSummary.meeting.meetingCompleted`
                        : `protocolReview.tabs.review.tabs.reviewSummary.meeting.meetingReady`
                  }
                />
              </Text>
              {isFullBoardMeetingCompleted && outcome ? (
                <MeetingOutcomeDetails outcome={outcome} />
              ) : (
                <Text fz="caption_l" fw={400} c="dimmed">
                  {isFullBoardMeetingCompleted ? (
                    protocolData?.about?.meeting_feedback || '-'
                  ) : (
                    <Translation
                      tkey={
                        isAlreadyMeetingScheduled
                          ? `protocolReview.tabs.review.tabs.reviewSummary.meeting.meetingScheduledDesc`
                          : `protocolReview.tabs.review.tabs.reviewSummary.meeting.meetingReadyDesc`
                      }
                    />
                  )}
                </Text>
              )}
              {canReturnToSubmitter && (
                <Text fz="caption_l" fw={400} c="dimmed">
                  <Translation tkey="protocolReview.tabs.review.tabs.reviewSummary.meeting.returnDesc" />
                </Text>
              )}
            </Stack>
            {canRemoveFromMeeting && (
              <Button
                size="sm"
                fz="caption_l"
                fw={500}
                w="fit-content"
                variant="default"
                type="button"
                loading={isUnmarking}
                leftSection={<IconCalendarMinus size={16} stroke={2} />}
                onClick={openUnmarkConfirm}
                data-testid="remove-from-meeting"
              >
                <Translation tkey="protocolReview.tabs.review.tabs.reviewSummary.meeting.remove.btnLabel" />
              </Button>
            )}
            {(canMark || canReturnToSubmitter) && (
              <Group gap={rem(8)}>
                {canMark && (
                  <Button
                    size="sm"
                    fz="caption_l"
                    fw={500}
                    w="fit-content"
                    type="button"
                    onClick={() => handleOpenMeetingScheduleModal()}
                  >
                    <Translation tkey="protocolReview.tabs.review.tabs.reviewSummary.meeting.btnLabel" />
                  </Button>
                )}
                {canReturnToSubmitter && (
                  <Button
                    size="sm"
                    fz="caption_l"
                    fw={500}
                    w="fit-content"
                    variant="default"
                    type="button"
                    leftSection={<IconArrowBackUp size={16} stroke={2} />}
                    onClick={() => handleOpenForwardToSubmitterModal()}
                    data-testid="return-to-submitter-before-meeting"
                  >
                    <Translation tkey="protocolReview.tabs.review.tabs.reviewSummary.meeting.returnBtnLabel" />
                  </Button>
                )}
              </Group>
            )}
          </Stack>
        </Flex>
      </Card>
    </Stack>
  );
}

const OUTCOME_ISSUES = [
  ['technical_issues', 'technicalIssues'],
  ['ethical_issues', 'ethicalIssues'],
  ['informed_consent_issues', 'informedConsentIssues'],
  ['remarks', 'remarks'],
] as const;

function MeetingOutcomeDetails({ outcome }: { outcome: IMeetingOutcome }) {
  const { t } = useTranslation();
  const prefix =
    'protocolReview.tabs.review.tabs.reviewSummary.meeting.outcome';
  return (
    <Stack gap={rem(4)} data-testid="meeting-outcome">
      <RelativeDate
        date={outcome.meeting_date}
        prefix={t(
          'protocolReview.tabs.review.tabs.reviewSummary.management.heldPrefix',
        )}
        fz="caption_l"
        c="dimmed"
      />
      <Text fz="body_s" fw={500}>
        <Translation tkey={`${prefix}.decision`} />:{' '}
        {outcome.decision_display || '-'}
      </Text>
      {OUTCOME_ISSUES.filter(([field]) => !!outcome[field]).map(
        ([field, label]) => (
          <Text key={field} fz="caption_l" style={{ whiteSpace: 'pre-line' }}>
            <Text span fz="caption_l" fw={500}>
              <Translation tkey={`${prefix}.${label}`} />:
            </Text>{' '}
            {outcome[field]}
          </Text>
        ),
      )}
    </Stack>
  );
}
