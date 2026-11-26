import { Button, Center, Drawer, Loader, Text } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconBuildingBank } from '@tabler/icons-react';
import { toastApiError } from '@utils/api.utils';
import { useSearchParams } from 'react-router-dom';
import ConversationPanel from './components/ConversationPanel';
import MessageButton from './components/MessageButton';
import {
  useFeeThread,
  usePaymentThread,
  useRequestBankDetails,
} from './hooks/useConversations';

/** `?messages=` (any value) opens the drawer, e.g. from a notification */
const PARAM = 'messages';

type PaymentMessageDrawerProps =
  | {
      /** Account team ↔ research team about a protocol's fee */
      kind: 'protocol_fee';
      protocolId: ID;
      title: string;
    }
  | {
      /** Account team ↔ a reviewer about review payments */
      kind: 'reviewer_payment';
      ircId: ID;
      reviewerId: ID;
      title: string;
      canPay: boolean;
      /** Offer "Request bank details" (none on file) */
      missingBankDetails?: boolean;
    };

/**
 * "Message" button for the account user's pages (Protocol Fee details, reviewer
 * details). It opens the single conversation for that fee or reviewer.
 */
export default function PaymentMessageDrawer(props: PaymentMessageDrawerProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const opened = !!searchParams.get(PARAM);
  const isFee = props.kind === 'protocol_fee';
  const fee = useFeeThread(isFee ? props.protocolId : null, isFee);
  const payment = usePaymentThread(
    !isFee ? props.ircId : null,
    !isFee ? props.reviewerId : null,
    !isFee,
  );
  const thread = isFee ? fee : payment;
  const requestBank = useRequestBankDetails();

  const show = (open: boolean) =>
    setSearchParams(
      (params) => {
        if (open) params.set(PARAM, 'open');
        else params.delete(PARAM);
        return params;
      },
      { replace: true },
    );

  if (thread.isError) return null;

  const requestBankButton = !isFee &&
    props.canPay &&
    props.missingBankDetails && (
      <Button
        size="xs"
        radius="md"
        variant="default"
        leftSection={<IconBuildingBank size={14} />}
        loading={requestBank.isPending}
        data-testid="request-bank-details"
        onClick={() =>
          requestBank.mutate(
            { irc: props.ircId, reviewer: props.reviewerId },
            {
              onSuccess: () =>
                notifications.show({
                  color: 'green',
                  message: 'The reviewer has been asked to add bank details.',
                }),
              onError: toastApiError,
            },
          )
        }
      >
        Request bank details
      </Button>
    );

  return (
    <>
      <MessageButton
        unread={thread.data?.unread_count ?? 0}
        onClick={() => show(true)}
      />
      <Drawer
        opened={opened}
        onClose={() => show(false)}
        position="right"
        size="lg"
        title={<Text fw={500}>Messages – {props.title}</Text>}
      >
        {thread.data ? (
          <ConversationPanel
            conversationId={thread.data.id}
            hideTitle
            height="calc(100vh - 340px)"
            headerActions={requestBankButton}
          />
        ) : (
          <Center h={200}>
            <Loader size="sm" />
          </Center>
        )}
      </Drawer>
    </>
  );
}
