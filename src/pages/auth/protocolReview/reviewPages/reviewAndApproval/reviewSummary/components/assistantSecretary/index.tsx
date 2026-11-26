import {
  PROTOCOL_REVIEWER_ROLES,
  PROTOCOL_REVIEWER_STATUS,
  PROTOCOL_STAGES,
} from '@/constants/protocols';
import { IListReponse } from '@/interface/api.interface';
import {
  IAssistantSecretary,
  ProtocolReviewParams,
} from '@/interface/protocol.interface';
import Translation from '@components/Translation';
import useFetch from '@hooks/useFetch';
import {
  Button,
  Card,
  Group,
  rem,
  Stack,
  Text,
  ThemeIcon,
} from '@mantine/core';
import useIsLeadSecretary from '@pages/auth/protocolReview/hooks/useIsLeadSecretary';
import useProtocolReviewer from '@pages/auth/protocolReview/hooks/useProtocolReviewer';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { handleOpenAssignSecretaryModal } from '@pages/auth/protocolReview/reviewPages/components/assignAsistantSecretary/components/AssignSecretaryModal';
import { IconPlus, IconUsers } from '@tabler/icons-react';
import { isNotEmptyArray } from '@utils/array.utils';
import { useParams } from 'react-router-dom';
import AssignAsistantSecretary from '../../../../components/assignAsistantSecretary';
import ProtocolReviewers from '../protocolReviewers';

export default function AssistantSecretary() {
  const [assistantSecretaries] = useProtocolReviewer({
    filters: `reviewer_role=${PROTOCOL_REVIEWER_ROLES.ASSISTANT_SECRETARY}`,
  });
  const { id } = useParams<ProtocolReviewParams>();
  const {
    protocol: protocolData,
    isPureSecretaryRole,
    stage,
  } = useProtocolReviewUtils({
    protocolId: id,
  });
  const isLeadSecretary = useIsLeadSecretary();
  const assignedIRCId = protocolData?.routing?.assigned_irc;

  const assistantSecretaryQueryData = useFetch<
    'get',
    IListReponse<IAssistantSecretary>
  >(
    `/irc/assistant-members/`,
    'get',
    { enabled: !!assignedIRCId },
    `irc=${assignedIRCId}`,
  );
  const data = assistantSecretaryQueryData?.data?.data?.results || [];

  const canAssignAssistantSecretary =
    isLeadSecretary && !assistantSecretaries.length && !!data.length;

  const [protocolReviewers] = useProtocolReviewer({
    filters: `reviewer_role=${PROTOCOL_REVIEWER_ROLES.ASSISTANT_SECRETARY}&reviewer_status=${PROTOCOL_REVIEWER_STATUS.ACCEPTED}`,
  });
  const hasAcceptedReviewer = protocolReviewers.length > 0;

  const reviewerAssignableCondition =
    isPureSecretaryRole &&
    isLeadSecretary &&
    [
      PROTOCOL_STAGES.INITIAL_SUBMISSION,
      PROTOCOL_STAGES.REVISED_RESUBMISSION,
    ].includes(stage) &&
    !hasAcceptedReviewer;

  return (
    <>
      {canAssignAssistantSecretary && <AssignAsistantSecretary />}

      {isNotEmptyArray(assistantSecretaries) && (
        <Card bg="gray.0" radius="xl" withBorder={false}>
          <Stack gap={rem(8)}>
            <Group justify="space-between">
              <Group gap={rem(4)}>
                <ThemeIcon variant="transparent" color="blue.7">
                  <IconUsers size={20} />
                </ThemeIcon>
                <Text className="flex gap-x-1  items-center" fw={500}>
                  <Translation tkey="protocolReview.tabs.review.tabs.reviewSummary.assistantSecretary.title" />
                </Text>
              </Group>
              {reviewerAssignableCondition && (
                <Button
                  variant="default"
                  bg="white"
                  size="sm"
                  color="black"
                  rightSection={<IconPlus size={16} />}
                  w="fit-content"
                  onClick={() => handleOpenAssignSecretaryModal()}
                >
                  Assign Assistant Secretary
                </Button>
              )}
            </Group>
            <ProtocolReviewers
              isAssistantSecretary
              reviewerRole={PROTOCOL_REVIEWER_ROLES.ASSISTANT_SECRETARY}
            />
          </Stack>
        </Card>
      )}
    </>
  );
}
