import { ProtocolReviewParams } from '@/interface/protocol.interface';
import SuspenseWrapper from '@components/SuspenseWrapper';
import { useInitializeComments } from '@hooks/comments/useInitializeComments';
import { Card, Text } from '@mantine/core';
import useIsLeadSecretary from '@pages/auth/protocolReview/hooks/useIsLeadSecretary';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { ScrollRestoration, useParams } from 'react-router-dom';
import HistoryProvider from '../../contexts/fieldHistory';
import PaymentForm from './components/paymentForm';
import PaymentView from './components/paymentView';

export default function ProtocolReviewPaymentDetails() {
  useInitializeComments('payment');
  const { id } = useParams<ProtocolReviewParams>();
  const {
    protocol: protocolData,
    isLoading,
    isSubmitterRole,
    isPureSecretaryRole,
    isProtocolFeeRequired,
  } = useProtocolReviewUtils({ protocolId: id });
  const isLeadSecretary = useIsLeadSecretary();

  const canPay = !isLoading && isSubmitterRole && !protocolData?.payment;

  const canSendPaymentAlert =
    isPureSecretaryRole &&
    isLeadSecretary &&
    !protocolData?.payment &&
    isProtocolFeeRequired;

  return (
    <>
      <ScrollRestoration />

      <HistoryProvider>
        <SuspenseWrapper isLoading={isLoading}>
          {isProtocolFeeRequired ? (
            <>
              {canPay ? (
                <PaymentForm />
              ) : (
                <PaymentView showSendPaymentAlert={canSendPaymentAlert} />
              )}
            </>
          ) : (
            <Card>
              <Text>Payment fee is not required</Text>
            </Card>
          )}
        </SuspenseWrapper>
      </HistoryProvider>
    </>
  );
}
