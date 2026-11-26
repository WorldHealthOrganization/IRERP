import { PaymentSetting } from '@/interface/paymentConfiguration.interface';
import useFetch from '@hooks/useFetch';
import queryClient from '@libs/queryClient';
import { notifications } from '@mantine/notifications';
import toastError from '@utils/toastError';

export function usePaymentMutation() {
  return useFetch<'post', PaymentSetting>(
    '/protocols/payment/config/',
    'post',
    {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: ['/protocols/payment/config/'],
        });
        notifications.show({
          color: 'green',
          title: 'Success!',
          message: 'Payment Configuration successfully updated!',
        });
      },
      onError: (error) => {
        toastError(error.error);
      },
    },
  );
}
