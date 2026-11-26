import { PAYMENT_STATUS_OPTIONS } from '@/constants/protocols';
import { ProtocolFormParams } from '@/interface/protocol.interface';
import { protocolReViewQueryOptions } from '@/queries/protocolQuery';
import { TPaymentVerification } from '@/validations/protocol/paymentVerfication.validation';
import FormElements from '@components/Form/Elements';
import useFetch from '@hooks/useFetch';
import queryClient from '@libs/queryClient';
import { Button, Divider, Group, Stack } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import toastError from '@utils/toastError';
import { useParams } from 'react-router-dom';

interface PaymentModalProps {
  paymentId: string;
  form: UseFormReturnType<TPaymentVerification>;
}

export default function PaymentVerificationModalFields({
  paymentId,
  form,
}: PaymentModalProps) {
  const { id: protocolId } = useParams<ProtocolFormParams>();

  const updatePaymentVerification = useFetch<'post', TPaymentVerification>(
    `/protocols/payment/${paymentId}/status`,
    'post',
    {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: protocolReViewQueryOptions(protocolId as ID).queryKey,
        });
        modals.close('payment-verification-modal');
        notifications.show({
          color: 'green',
          message: 'Payment Verification successfully updated!',
        });
      },
      onError: (error) => {
        if (!error?.error) return;
        toastError(error.error);
      },
    },
  );
  const handleSubmit = (values: TPaymentVerification) => {
    updatePaymentVerification.mutate({
      status: values.status,
      remarks: values.remarks,
    });
  };
  return (
    <form onSubmit={form.onSubmit(handleSubmit)}>
      <Stack>
        <FormElements
          type="select"
          label="Update Payment Verfication Status"
          placeholder="Payment Verification status.."
          data={PAYMENT_STATUS_OPTIONS}
          {...form.getInputProps('status')}
        />
        <FormElements
          type="textarea"
          label="Verification remarks"
          placeholder="write your remarks.."
          {...form.getInputProps('remarks')}
        />
        <Divider my="xs" />
        <Group justify="flex-end">
          <Button
            variant="outline"
            size="sm"
            onClick={() => modals.close('payment-verification-modal')}
          >
            Cancel
          </Button>
          <Button type="submit" size="sm">
            Confirm Verification
          </Button>
        </Group>
      </Stack>
    </form>
  );
}
