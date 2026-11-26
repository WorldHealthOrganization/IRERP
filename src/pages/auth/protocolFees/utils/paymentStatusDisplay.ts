import { PAYMENT_STATUS_LABELS } from '@/constants/protocols';
import { IPayment } from '@/interface/protocol.interface';
import {
  PaymentFeeStatus,
  getPaymentBadgeStyles,
} from '@/pages/auth/protocolReview/reviewPages/paymentDetails/utils/getPaymentBagdeColor';

export const getPaymentFeeStatusDisplay = (payment?: IPayment | null) => {
  const status: PaymentFeeStatus = payment?.payment_status ?? 'not_paid';
  const label =
    status === 'not_paid'
      ? 'Not Paid'
      : (PAYMENT_STATUS_LABELS[status] ?? status);

  return {
    status,
    label,
    badgeStyles: getPaymentBadgeStyles(status),
  };
};
