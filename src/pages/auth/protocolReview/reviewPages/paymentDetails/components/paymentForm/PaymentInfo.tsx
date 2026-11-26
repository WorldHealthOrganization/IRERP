import ProtocolPaymentSubmissionFeeAlert from '@components/ProtocolPaymentSubmissionFeeAlert';

export default function PaymentInfo({
  submissionFee,
  remarks,
  currency,
}: {
  submissionFee: number;
  remarks: string;
  currency: string;
}) {
  return (
    <ProtocolPaymentSubmissionFeeAlert
      submissionFee={submissionFee}
      remarks={remarks}
      currency={currency}
      alertProps={{ mb: 'md' }}
    />
  );
}
