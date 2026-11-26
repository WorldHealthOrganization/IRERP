import { PAYMENT_STATUS } from '@/constants/protocols';

export type PaymentFeeStatus = PAYMENT_STATUS | 'not_paid';

export const getPaymentBadgeStyles = (status: PaymentFeeStatus) => {
  switch (status) {
    case 'not_paid':
      return { bg: 'gray.1', c: 'gray.9' };
    case PAYMENT_STATUS.PENDING:
      return { bg: 'orange.1', c: 'orange.9' };
    case PAYMENT_STATUS.VERIFIED:
      return { bg: 'green.1', c: 'green.9' };
    case PAYMENT_STATUS.CANCELLED:
    case PAYMENT_STATUS.INVALID:
    case PAYMENT_STATUS.FAILED:
      return { bg: 'red.1', c: 'red.9' };
    case PAYMENT_STATUS.COMPLETED:
      return { bg: 'blue.1', c: 'blue.9' };
    default:
      return { bg: 'gray.1', c: 'gray.9' };
  }
};
