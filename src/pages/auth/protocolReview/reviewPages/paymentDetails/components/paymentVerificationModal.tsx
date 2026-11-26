import { PAYMENT_STATUS } from '@/constants/protocols';
import {
  paymentVerificationSchema,
  TPaymentVerification,
} from '@/validations/protocol/paymentVerfication.validation';
import Translation from '@components/Translation';
import { ActionIcon, Divider, Group, Text } from '@mantine/core';
import { useForm } from '@mantine/form';
import { zodResolver } from '@utils/zodResolver';
import { modals } from '@mantine/modals';
import { IconX } from '@tabler/icons-react';
import { useEffect } from 'react';
import PaymentVerificationModalFields from './paymentVerificationModalFields';

export interface PaymentItem {
  payment_status: PAYMENT_STATUS;
  remarks?: string;
  payment_id?: string;
}

export default function PaymentVerificationModal({
  payment_status,
  remarks,
  payment_id,
}: PaymentItem) {
  const form = useForm<TPaymentVerification>({
    mode: 'controlled',
    initialValues: {
      status: payment_status || '',
      remarks: '',
    },
    validate: zodResolver(paymentVerificationSchema),
  });

  useEffect(() => {
    form.setValues({
      status: payment_status,
      remarks,
    });
  }, [payment_status, remarks]);
  return (
    <>
      <Group justify="space-between">
        <Text fz="body_l" fw={500}>
          <Translation tkey="protocolReview.tabs.payment.paymentVerificationModal.title" />
        </Text>

        <ActionIcon
          variant="default"
          bg={'gray.1'}
          size={'sm'}
          onClick={() => modals.close('payment-verification-modal')}
        >
          <IconX size={16} color="gray" />
        </ActionIcon>
      </Group>
      <Text fz="body_s" c="dimmed">
        <Translation tkey="protocolReview.tabs.payment.paymentVerificationModal.desc" />
      </Text>
      <Divider my="md" />
      <PaymentVerificationModalFields
        form={form}
        paymentId={payment_id as string}
      />
    </>
  );
}
