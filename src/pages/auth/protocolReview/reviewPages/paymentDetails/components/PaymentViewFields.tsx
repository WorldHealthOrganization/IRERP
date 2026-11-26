import { PAYMENT_STATUS_LABELS } from '@/constants/protocols';
import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import Translation from '@components/Translation';
import CurrencyAmountView from '@components/ViewComponents/CurrencyAmountView';
import ReduxViewComponent from '@components/ViewComponents/ReduxViewComponent';
import useTranslation from '@hooks/useTranslation';
import { Badge, Grid, rem, Text } from '@mantine/core';
import { useSelector } from 'react-redux';
import { getPaymentBadgeStyles } from '../utils/getPaymentBagdeColor';

export default function PaymentViewFields() {
  const { t } = useTranslation();
  const { payment } = useSelector(selectProtocolReview);
  const paymentStatus = payment?.payment_status?.value;

  return (
    <>
      <Grid>
        <Grid.Col span={6}>
          <ReduxViewComponent
            reduxState={payment}
            reference="payment_method"
            type="text"
            label={t('protocolReview.tabs.payment.paymentMethod.label')}
          />
        </Grid.Col>
        <Grid.Col span={6}>
          <Text>
            <Translation tkey="protocolReview.tabs.payment.paymentStatus.label" />
          </Text>
          {payment?.payment_status.value ? (
            <Badge
              tt="none"
              radius="lg"
              size={rem(24)}
              px={rem(12)}
              fz="caption_m"
              fw={500}
              {...getPaymentBadgeStyles(paymentStatus)}
            >
              {PAYMENT_STATUS_LABELS[paymentStatus]}
            </Badge>
          ) : (
            <Text c="dimmed">-</Text>
          )}
        </Grid.Col>

        <Grid.Col span={6}>
          <CurrencyAmountView
            value={payment.transaction_amount.value}
            currency={payment.currency.value}
            oldValue={payment.transaction_amount.oldValue}
            oldCurrency={payment.currency.oldValue}
            containerProps={{
              pl: rem(12),
              pt: rem(8),
            }}
            label={t('protocolReview.tabs.payment.paidAmount.label')}
          />
        </Grid.Col>

        <Grid.Col span={6}>
          <ReduxViewComponent
            reduxState={payment}
            reference="transaction_date"
            type="date"
            label={t('protocolReview.tabs.payment.transactionDate.label')}
          />
        </Grid.Col>
        <Grid.Col span={6}>
          <ReduxViewComponent
            reduxState={payment}
            reference="payment_proof"
            type="file"
            label={t('protocolReview.tabs.payment.paymentProof.label')}
          />
        </Grid.Col>
        <Grid.Col span={6}>
          <ReduxViewComponent
            reduxState={payment}
            reference="deposited_by"
            type="text"
            label={t('protocolReview.tabs.payment.depositedBy.label')}
          />
        </Grid.Col>
      </Grid>

      <ReduxViewComponent
        reduxState={payment}
        reference="remarks"
        type="text"
        label={t('protocolReview.tabs.payment.paymentRemarks.label')}
      />
    </>
  );
}
