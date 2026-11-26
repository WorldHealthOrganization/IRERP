import {
  PROTOCOL_REVIEWER_ROLES,
  PROTOCOL_REVIEWER_STATUS,
  PROTOCOL_STAGES,
  ROLES,
} from '@/constants/protocols';
import { IListReponse } from '@/interface/api.interface';
import {
  IAssistantSecretary,
  IProtocolReviewer,
  ProtocolReviewParams,
} from '@/interface/protocol.interface';
import useFetch from '@hooks/useFetch';
import useTranslation from '@hooks/useTranslation';
import {
  Avatar,
  Badge,
  Button,
  Group,
  Paper,
  rem,
  SimpleGrid,
  Stack,
  Text,
} from '@mantine/core';
import useIsLeadSecretary from '@pages/auth/protocolReview/hooks/useIsLeadSecretary';
import useProtocolReviewer from '@pages/auth/protocolReview/hooks/useProtocolReviewer';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { handleOpenAssignSecretaryModal } from '@pages/auth/protocolReview/reviewPages/components/assignAsistantSecretary/components/AssignSecretaryModal';
import { IconPlus } from '@tabler/icons-react';
import { formatDate } from '@utils/date.utils';
import { ReactNode } from 'react';
import { useParams } from 'react-router-dom';
import ReviewerProfileAction from '../protocolReviewers/components/ReviewerProfileAction';
import { getReviewerState } from '../protocolReviewers/helpers/reviewerState';
import { getPastPeople, PastPersonDetail } from './PastPeople';
import { WORKFLOW } from './WorkflowStep';

const STATE_COLOR: Record<string, string> = {
  invited: 'yellow',
  reviewing: 'blue',
  overdue: 'red',
  completed: 'green',
};

function PersonBlock({
  role,
  name,
  detail,
  status,
  action,
  cornerAction,
  previous,
}: {
  role: ReactNode;
  name?: string;
  detail?: ReactNode;
  status?: ReactNode;
  action?: ReactNode;
  cornerAction?: ReactNode;
  previous?: IProtocolReviewer;
}) {
  const { t } = useTranslation();
  return (
    <Paper
      radius="md"
      p={{ base: 'sm', sm: 'md' }}
      bg="gray.0"
      data-testid="assigned-person"
    >
      <Stack gap={rem(8)} h="100%" justify="space-between">
        <Stack gap={rem(6)}>
          <Group justify="space-between" wrap="nowrap" gap="xs" mih={rem(28)}>
            <Text fz="caption_m" fw={500} c="dimmed" tt="uppercase">
              {role}
            </Text>
            {cornerAction}
          </Group>
          {name ? (
            <Group gap="sm" wrap="nowrap">
              <Avatar name={name} color="initials" radius="xl" size={32} />
              <Stack gap={0} style={{ minWidth: 0 }}>
                <Text fz="caption_l" fw={500} truncate>
                  {name}
                </Text>
                {detail && (
                  <Text fz="caption_m" c="dimmed">
                    {detail}
                  </Text>
                )}
              </Stack>
            </Group>
          ) : (
            <Stack gap={rem(6)}>
              <Text fz="caption_l" c="dimmed">
                {t(`${WORKFLOW}.assigned.none`)}
              </Text>
              {previous && (
                <Stack gap={2} data-testid="previous-person">
                  <Text fz="caption_m" c="dimmed">
                    {t(`${WORKFLOW}.history.previously`)}
                  </Text>
                  <Text fz="caption_l" fw={500} c="dark.6">
                    {previous.reviewer_name}
                  </Text>
                  <PastPersonDetail data={previous} />
                </Stack>
              )}
            </Stack>
          )}
          {status}
        </Stack>
        {action}
      </Stack>
    </Paper>
  );
}

export default function AssignedToStrip() {
  const { t } = useTranslation();
  const { id } = useParams<ProtocolReviewParams>();
  const { protocol, isPureSecretaryRole, stage } = useProtocolReviewUtils({
    protocolId: id,
  });
  const review = protocol?.review_and_approval;
  const isLeadSecretary = useIsLeadSecretary();

  const [assistants] = useProtocolReviewer({
    filters: `reviewer_role=${PROTOCOL_REVIEWER_ROLES.ASSISTANT_SECRETARY}`,
  });
  const [siteSecretaries] = useProtocolReviewer({
    protocolId: id as ID,
    filters: `reviewer_role=${ROLES.SITE_SECRETARY}`,
  });
  const assignedIRCId = protocol?.routing?.assigned_irc;
  const ircAssistants = useFetch<'get', IListReponse<IAssistantSecretary>>(
    `/irc/assistant-members/`,
    'get',
    { enabled: !!assignedIRCId },
    `irc=${assignedIRCId}`,
  );

  const assistant: IProtocolReviewer | undefined =
    assistants.find(
      (a) => a.reviewer_status === PROTOCOL_REVIEWER_STATUS.ACCEPTED,
    ) ??
    assistants.find(
      (a) => a.reviewer_status === PROTOCOL_REVIEWER_STATUS.INVITED,
    );
  const canAssignAssistant =
    !assistant &&
    isPureSecretaryRole &&
    isLeadSecretary &&
    [
      PROTOCOL_STAGES.INITIAL_SUBMISSION,
      PROTOCOL_STAGES.REVISED_RESUBMISSION,
    ].includes(stage) &&
    !!ircAssistants?.data?.data?.results?.length;
  const assistantState = assistant ? getReviewerState(assistant) : undefined;
  const previousAssistant = assistant
    ? undefined
    : getPastPeople(assistants)[0]?.data;
  const siteSecretary = review?.has_same_assigned_secretary
    ? undefined
    : siteSecretaries[0];

  return (
    <Stack gap={rem(8)} data-testid="assigned-to">
      <Text fz="body_s" fw={500}>
        {t(`${WORKFLOW}.assigned.title`)}
      </Text>
      <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
        <PersonBlock
          role={t(`${WORKFLOW}.assigned.lead`)}
          name={
            review?.has_assigned_ms ? review?.assigned_ms_fullname : undefined
          }
          detail={
            review?.ms_assigned_date
              ? t(`${WORKFLOW}.assigned.since`, {
                  date: formatDate(review.ms_assigned_date),
                })
              : undefined
          }
        />
        <PersonBlock
          role={t(`${WORKFLOW}.assigned.assistant`)}
          name={assistant?.reviewer_name}
          status={
            assistantState && (
              <Badge
                variant="light"
                color={STATE_COLOR[assistantState] ?? 'gray'}
                tt="none"
                w="fit-content"
              >
                {t(`${WORKFLOW}.personState.${assistantState}`)}
              </Badge>
            )
          }
          cornerAction={assistant && <ReviewerProfileAction data={assistant} />}
          previous={previousAssistant}
          action={
            !assistant &&
            canAssignAssistant && (
              <Button
                variant="light"
                size="sm"
                fw={500}
                fz="caption_l"
                w="fit-content"
                leftSection={<IconPlus size={14} />}
                onClick={() => handleOpenAssignSecretaryModal()}
              >
                {t(`${WORKFLOW}.assigned.assign`)}
              </Button>
            )
          }
        />
        <PersonBlock
          role={t(`${WORKFLOW}.assigned.site`)}
          name={siteSecretary?.reviewer_name}
        />
      </SimpleGrid>
    </Stack>
  );
}
