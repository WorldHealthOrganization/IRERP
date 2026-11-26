import { PROTOCOL_REVIEW_ROUTE_STEPS } from '@/constants/protocols';
import {
  ProtocolPostApprovalParams,
  ProtocolReviewParams,
} from '@/interface/protocol.interface';
import AuthHeader from '@/layouts/auth/Header';
import { AUTH_DASHBOARD, AUTH_PROTOCOLS_MODULE } from '@/route-names';
import { Box, Button, Text } from '@mantine/core';
import { IconArrowLeft } from '@tabler/icons-react';
import { getProtocolViewRoute } from '@utils/protocol.utils';
import { useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import ProtocolMessageDrawer from '@pages/auth/conversations/ProtocolMessageDrawer';
import useProtocolReviewUtils from '../hooks/useProtocolReviewUtils';

export default function ProtocolReviewHeader({
  type = 'view',
}: {
  type?: 'view' | 'post_approval';
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const { id, step, reportType } = useParams<
    ProtocolReviewParams | ProtocolPostApprovalParams
  >();
  const { status, isLoading, protocol, currentRole, isProtocolFeeRequired } =
    useProtocolReviewUtils({
      protocolId: id,
    });

  // Links from before messages moved into a drawer pointed to a "messages"
  // step; open the Summary page with the drawer on that conversation instead.
  const isOldMessagesLink = (step as string) === 'messages';
  useEffect(() => {
    if (!isOldMessagesLink) return;
    const params = new URLSearchParams(location.search);
    const thread = params.get('thread');
    params.delete('thread');
    params.set('messages', thread || 'list');
    navigate(
      `${getProtocolViewRoute({
        id,
        step: PROTOCOL_REVIEW_ROUTE_STEPS.SUMMARY,
        status,
      })}?${params}`,
      { replace: true, state: location.state },
    );
  }, [isOldMessagesLink]);

  useEffect(() => {
    if (type !== 'post_approval' && !isLoading && !isOldMessagesLink) {
      navigate(
        // Keep the query string (e.g. ?messages= opens the message drawer)
        getProtocolViewRoute({
          id,
          step: step as PROTOCOL_REVIEW_ROUTE_STEPS,
          status,
        }) + location.search,
        { replace: true, state: location.state },
      );
    }
  }, [isLoading, status]);

  const protocolListUrl = protocol?.about?.assigned_irc
    ? AUTH_PROTOCOLS_MODULE.replace(
        ':type',
        protocol.about.assigned_irc as string,
      ).replace(':role', currentRole)
    : AUTH_DASHBOARD;

  const route = reportType
    ? getProtocolViewRoute({
        id,
        step: PROTOCOL_REVIEW_ROUTE_STEPS.POST_APPROVAL,
        status,
      })
    : (location.state?.from as string) || protocolListUrl;

  return (
    <AuthHeader
      leftSection={
        <Button
          leftSection={<IconArrowLeft size={16} />}
          variant="outline"
          type="button"
          onClick={() => navigate(route)}
          fw={500}
        >
          Back
        </Button>
      }
      midSection={
        <Text size="lg" fw={500}>
          Review Protocol Application
        </Text>
      }
      rightSection={
        id ? (
          <ProtocolMessageDrawer
            protocolId={id}
            showFeeThread={!!isProtocolFeeRequired}
          />
        ) : (
          <Box></Box>
        )
      }
    />
  );
}
