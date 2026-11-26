import {
  PROTOCOL_REVIEW_ROUTE_STEPS,
  PROTOCOL_REVIEWER_ROLES,
  PROTOCOL_REVIEWER_STATUS,
} from '@/constants/protocols';
import { IListReponse } from '@/interface/api.interface';
import { Comment } from '@/interface/comment.interface';
import {
  IAssistantSecretary,
  ProtocolReviewParams,
} from '@/interface/protocol.interface';
import { RootState } from '@/redux/store';
import { PROTOCOL_REVIEW_ROUTE } from '@/route-names';
import useFetch from '@hooks/useFetch';
import { Button, Card, Group, rem, Stack, Text } from '@mantine/core';
import useProtocolReviewer from '@pages/auth/protocolReview/hooks/useProtocolReviewer';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { IconArrowRight } from '@tabler/icons-react';
import { isNotEmptyArray } from '@utils/array.utils';
import { createRoutePath } from '@utils/route.utils';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';

export default function SecretaryInitialSubmissionAction() {
  const { id, type } = useParams<ProtocolReviewParams>();
  const navigate = useNavigate();
  const userId = useSelector((state: RootState) => state.user.profile?.id);
  const { protocolReviewRoute, protocol } = useProtocolReviewUtils({
    routeProps: {
      id: id as string,
      step: PROTOCOL_REVIEW_ROUTE_STEPS.ABOUT_YOUR_RESEARCH,
    },
  });

  const [astSecretaries, { isLoading: isLoadingAstSecretaries }] =
    useProtocolReviewer({
      filters: `reviewer_role=${PROTOCOL_REVIEWER_ROLES.ASSISTANT_SECRETARY}&reviewer_status=${PROTOCOL_REVIEWER_STATUS.ACCEPTED}`,
    });

  const assignedIRCId = protocol?.routing?.assigned_irc;

  const ircAstSecretariesQueryData = useFetch<
    'get',
    IListReponse<IAssistantSecretary>
  >(
    `/irc/assistant-members/`,
    'get',
    { enabled: !!assignedIRCId },
    `irc=${assignedIRCId}`,
  );

  const myCommentsQuery = useFetch<'get', IListReponse<Comment>>(
    `/protocols/comments/?protocol=${id}&created_by=${userId}`,
    'get',
  );

  const hasMyComments = useMemo(
    () => (myCommentsQuery?.data?.data?.count || 0) > 0,
    [myCommentsQuery?.data?.data?.count],
  );

  if (
    !isLoadingAstSecretaries &&
    (isNotEmptyArray(astSecretaries) || !!hasMyComments)
  ) {
    return null;
  }

  return (
    <Card
      withBorder
      p="sm"
      radius="md"
      bg="blue.0"
      style={{ borderColor: 'var(--mantine-color-blue-2)' }}
      miw={rem(400)}
    >
      <Stack gap="xs">
        <Text fz="xs" c="blue.9" fw={500} ta="center">
          Next Steps: Proceed with the review yourself{' '}
          {isNotEmptyArray(ircAstSecretariesQueryData?.data?.data?.results) &&
            !ircAstSecretariesQueryData?.isLoading &&
            `or delegate the screening
          to an assistant secretary.`}
        </Text>
        <Group grow gap="xs" justify="center">
          <Button size="sm" onClick={() => navigate(protocolReviewRoute)}>
            Start Review
          </Button>
          {isNotEmptyArray(ircAstSecretariesQueryData?.data?.data?.results) &&
            !ircAstSecretariesQueryData?.isLoading && (
              <Button
                variant="outline"
                size="sm"
                rightSection={<IconArrowRight size={14} />}
                onClick={() =>
                  navigate(
                    createRoutePath(
                      {
                        id: id as string,
                        type,
                        step: PROTOCOL_REVIEW_ROUTE_STEPS.REVIEW_AND_APPROVAL,
                      },
                      PROTOCOL_REVIEW_ROUTE,
                    ),
                  )
                }
              >
                Delegate
              </Button>
            )}
        </Group>
      </Stack>
    </Card>
  );
}
