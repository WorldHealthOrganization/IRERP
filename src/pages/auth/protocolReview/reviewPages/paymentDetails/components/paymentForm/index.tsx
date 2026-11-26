import { IResponse } from '@/interface/api.interface';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { protocolReViewQueryOptions } from '@/queries/protocolQuery';
import {
  paymentSchema,
  TPaymentForm,
} from '@/validations/protocol/payment.validation';
import Translation from '@components/Translation';
import { FormValues } from '@hocs/withForm/devTools/FormValues';
import useFetch from '@hooks/useFetch';
import useTranslation from '@hooks/useTranslation';
import queryClient from '@libs/queryClient';
import {
  Button,
  Card,
  Divider,
  Group,
  rem,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { zodResolver } from '@utils/zodResolver';
import { notifications } from '@mantine/notifications';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { toastApiError } from '@utils/api.utils';
import { formatDateTimeToApi } from '@utils/date.utils';
import { UploadResponse } from '@utils/uploadFile';
import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import BankDetails from './BankDetails';
import PaymentFormFields from './PaymentFormFields';
import PaymentInfo from './PaymentInfo';

interface IPaymentInfo {
  submission_fee: number;
  remarks: string;
}
const initialValues = (protocolId: ID): TPaymentForm => ({
  protocol: protocolId,
  submission_fee: 0,
  payment_method: '',
  currency: 'NPR',
  deposited_by: '',
  transaction_amount: '',
  remarks: '',
  transaction_date: '',
  payment_proof: [],
});
export default function PaymentForm() {
  const { t } = useTranslation();
  const { id } = useParams<ProtocolReviewParams>();
  const { protocol: protocolData } = useProtocolReviewUtils({
    protocolId: id,
  });

  const ircId =
    (protocolData?.about?.assigned_irc as ID) ||
    (protocolData?.routing?.assigned_irc as ID);

  const protocolSubmissionFee = useFetch<'get', IResponse<IPaymentInfo>>(
    `/protocols/payment/calculate-fee/?protocol=${id}`,
    'get',
    {
      enabled: !!id,
    },
  );

  const submitPaymentMutation = useFetch<'post', TPaymentForm>(
    '/protocols/payment/',
    'post',
  );

  // const _currency = getCurrencyBasedOnEstimatedBudget(
  //   protocolData?.sponsorship_budget as ISponsorAndBudget,
  // );

  const form = useForm<TPaymentForm>({
    mode: 'controlled',
    initialValues: initialValues(id as ID),
    validate: zodResolver(paymentSchema),
  });

  useEffect(() => {
    const submissionFee = protocolSubmissionFee?.data?.data?.submission_fee;
    if (submissionFee != null) {
      form.setFieldValue('submission_fee', submissionFee);
    }
  }, [protocolSubmissionFee?.data?.data?.submission_fee]);

  // useEffect(() => {
  //   if (_currency) {
  //     form.setFieldValue('currency', _currency);
  //   }
  // }, [_currency]);

  const handleSubmit = (values: TPaymentForm) => {
    const payload: TPaymentForm = {
      ...values,
      protocol: id as ID,
      transaction_date: formatDateTimeToApi(values.transaction_date) as string,
      payment_proof: (values.payment_proof || []).map(
        (p) => (p as UploadResponse)?.id ?? p,
      ),
    };
    submitPaymentMutation.mutate(payload, {
      onSuccess: () => {
        queryClient.refetchQueries(protocolReViewQueryOptions(id as ID));
        notifications.show({
          color: 'green',
          message: t(
            'protocolReview.tabs.payment.paymentSubmission.successMsg',
          ),
        });
      },
      onError: (error) => {
        toastApiError(error);
      },
    });
  };

  return (
    <Card radius="xxl" bg="white" p={rem(24)}>
      <Group justify="space-between">
        <Title fz="body_m" fw={500}>
          <Translation tkey="protocolReview.tabs.payment.paymentSubmission.title" />
        </Title>
        <Text fz="caption_l" c="dimmed">
          <Translation tkey="protocolReview.tabs.payment.title" />
        </Text>
      </Group>
      <Divider mt={rem(16)} mb={rem(16)} />

      <Stack gap={rem(16)}>
        <PaymentInfo
          submissionFee={protocolSubmissionFee?.data?.data?.submission_fee || 0}
          remarks={protocolSubmissionFee?.data?.data?.remarks || ''}
          // currency={_currency || 'NPR'}
          currency="NPR"
        />

        <BankDetails ircId={ircId} />

        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Stack gap={rem(16)}>
            {import.meta.env.DEV && (
              <FormValues form={form} mode="controlled" formState={null} />
            )}
            <PaymentFormFields form={form} />

            <Group justify="flex-end">
              <Button
                type="submit"
                size="sm"
                loading={submitPaymentMutation.isPending}
              >
                <Translation tkey="protocolReview.tabs.payment.paymentSubmission.submit" />
              </Button>
            </Group>
          </Stack>
        </form>
      </Stack>
    </Card>
  );
}
