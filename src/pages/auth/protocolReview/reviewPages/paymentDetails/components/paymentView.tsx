import pendingImage from '@/assets/ircReview/submission-review.png';
import { PAYMENT_STATUS } from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import useProtocolReview from '@/queries/protocolQuery';
import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import ReduxViewGroupComponent from '@components/ViewComponents/ReduxViewGroupComponent';
import useTranslation from '@hooks/useTranslation';
import {
  Alert,
  Card,
  Divider,
  Image,
  NumberFormatter,
  rem,
  Stack,
  Text,
} from '@mantine/core';
import { IconAlertCircleFilled } from '@tabler/icons-react';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import PaymentViewFields from './PaymentViewFields';
import SendPaymentAlert from './sendPaymentAlert';
import VerificationDetails from './verificationDetails';

type PaymentViewProps = {
  showSendPaymentAlert?: boolean;
};

export default function PaymentView({
  showSendPaymentAlert = false,
}: PaymentViewProps) {
  const { t } = useTranslation();
  const { id } = useParams<ProtocolReviewParams>();
  const { payment } = useSelector(selectProtocolReview);
  const [protocol] = useProtocolReview({
    protocolId: id as string,
  });
  const paymentStatus = payment?.payment_status?.value;

  const isPaymentPending = !protocol?.payment;

  return (
    <Card radius="xxl" bg="white" p={rem(24)}>
      <Text fz="body_m" fw={500} mt={showSendPaymentAlert ? rem(16) : 0}>
        {t('protocolReview.tabs.payment.title')}
      </Text>

      <Divider mt={rem(16)} mb={rem(8)} />
      {showSendPaymentAlert && <SendPaymentAlert />}

      {isPaymentPending ? (
        <Card py={rem(50)} radius="lg" shadow="none" bg="transparent">
          <Stack justify="center" align="center" py="lg" gap={rem(8)}>
            <Image
              src={pendingImage}
              alt={t('protocolReview.tabs.payment.notice.pendingTitle')}
              h={90}
              w={90}
            />
            <Text fz="body_l" fw={500} ta="center" c="orange.7">
              Payment is due
            </Text>
            <Stack gap={rem(2)} justify="center" align="center">
              <Text
                ta="center"
                c="gray"
                fw={400}
                fz="body_s"
                w="30vw"
                mb={rem(8)}
              >
                The researcher has not paid the protocol submission fee yet.
                Payment details will be available for verification once the
                payment has been submitted.
              </Text>
              <Card bg="gray.0" radius="xl" withBorder>
                <Stack gap={rem(8)} justify="center">
                  <Text
                    ta="center"
                    c="gray.7"
                    fw={500}
                    fz="caption_l"
                    tt="uppercase"
                    w="25vw"
                  >
                    {t('protocolReview.tabs.payment.notice.pendingFeeLabel')}
                  </Text>
                  <Text ta="center" c="gray.9" fw={600} fz="body_l" w="25vw">
                    <NumberFormatter
                      prefix={`${protocol?.about?.currency || 'NPR'} `}
                      value={protocol?.about?.protocol_submission_fee || 0}
                      thousandSeparator=","
                      decimalScale={2}
                    />
                  </Text>
                </Stack>
              </Card>
            </Stack>
          </Stack>
        </Card>
      ) : (
        <Stack gap={rem(16)}>
          <ReduxViewGroupComponent
            label=""
            reference="payment"
            reduxState={payment}
          >
            <PaymentViewFields />
          </ReduxViewGroupComponent>

          <Alert
            mb="md"
            color="blue.3"
            title={t('protocolReview.tabs.payment.feeCalculation.title')}
            fz="body_s"
            fw={500}
            icon={<IconAlertCircleFilled color="var(--mantine-color-blue-6)" />}
            classNames={{
              title: 'text-black font-medium',
            }}
          >
            <Text fz="caption_l" c="dimmed" me="md">
              {payment?.protocol_submission_fee_remarks?.value || '-'}
            </Text>
          </Alert>

          {paymentStatus && paymentStatus === PAYMENT_STATUS.VERIFIED && (
            <>
              <Divider />

              <VerificationDetails
                payment_status={payment?.payment_status?.value ?? ''}
              />
            </>
          )}
        </Stack>
      )}
    </Card>
  );
}
