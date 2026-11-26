import { PROTOCOL_REVIEW_STATUS, ROLES } from '@/constants/protocols';
import { IListReponse } from '@/interface/api.interface';
import {
  IProtocolReviewer,
  ProtocolReviewParams,
} from '@/interface/protocol.interface';
import useProtocolReview from '@/queries/protocolQuery';
import Translation from '@components/Translation';
import useFetch from '@hooks/useFetch';
import {
  Avatar,
  Badge,
  Card,
  Divider,
  Group,
  rem,
  Stack,
  Text,
  Timeline,
} from '@mantine/core';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import dayjs from 'dayjs';
import { useParams } from 'react-router-dom';
import { NoProtocolDecision } from './components/NoProtocolDecision';

export default function Decision() {
  const { id } = useParams<ProtocolReviewParams>();
  const [protocol, protocolQuery] = useProtocolReview({
    protocolId: id as ID,
  });
  const decisionRoles =
    protocol?.about?.has_conflict_of_interest_for_secretary === true
      ? `${ROLES.SECRETARY},${ROLES.ADMIN_SECRETARY},${ROLES.ADMIN},${ROLES.CHAIRMAN}`
      : `${ROLES.SECRETARY},${ROLES.CHAIRMAN}`;
  const protocolDecisionQuery = useFetch<
    'get',
    IListReponse<IProtocolReviewer>
  >(
    `/protocols/reviewers/?protocol=${id}&reviewer_role=${decisionRoles}&status=${PROTOCOL_REVIEW_STATUS.COMPLETED}`,
    'get',
    {
      enabled: !!id && !protocolQuery.isLoading && !!protocol,
    },
  );
  const protocolDecisions = protocolDecisionQuery?.data?.data?.results || [];

  return (
    <Card radius="xxl" bg="white" p={rem(24)}>
      <Text fw={500} fz="body_m">
        <Translation tkey="protocolReview.tabs.review.tabs.decision.title" />
      </Text>
      <Divider my={rem(16)} />
      {protocolDecisions.length ? (
        <Timeline
          bulletSize={24}
          lineWidth={1}
          active={protocolDecisions.length}
          color="blue"
        >
          {protocolDecisions.map((item, i) => (
            <Timeline.Item
              key={i}
              lineVariant="dashed"
              title={
                <Stack gap={0} w="100%">
                  <Group justify="start" gap={rem(8)}>
                    <Text fw={500} fz="caption_l" c="black">
                      {item.reviewer_name}
                    </Text>

                    <Text span c="gray" fw={500} fz="caption_l">
                      {dayjs(item?.review_submitted_date).format(
                        import.meta.env.VITE_DATE_FORMAT,
                      ) || '-'}
                    </Text>
                  </Group>
                  {!!item.reviewer_role && (
                    <Badge
                      size="xs"
                      fz="caption_s"
                      c="blue.7"
                      bg="blue.1"
                      tt="none"
                    >
                      {normalizeSnakeCase(item.reviewer_role)}
                    </Badge>
                  )}
                </Stack>
              }
              bullet={
                <Avatar
                  size={22}
                  radius="full"
                  color="blue"
                  src={item.reviewer_img}
                  name={item.reviewer_name}
                />
              }
            >
              <Text fz="caption_l" fw={500}>
                {item.reviewer_comment || '-'}
              </Text>
            </Timeline.Item>
          ))}
        </Timeline>
      ) : (
        <NoProtocolDecision />
      )}
    </Card>
  );
}
