import { IResponse, IResponseError } from '@/interface/api.interface';
import { IReviewerPaymentSettings } from '@/interface/reviewerPayment.interface';
import {
  reviewerPaymentSettingsSchema,
  TReviewerPaymentSettings,
} from '@/validations/reviewerPayment.validation';
import FormElements from '@components/Form/Elements';
import useFetch from '@hooks/useFetch';
import queryClient from '@libs/queryClient';
import {
  ActionIcon,
  Alert,
  Button,
  Group,
  Loader,
  rem,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { zodResolver } from '@utils/zodResolver';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import { IconAlertTriangle, IconX } from '@tabler/icons-react';
import toastError from '@utils/toastError';
import { AxiosError } from 'axios';
import { useEffect } from 'react';
import { useParams } from 'react-router-dom';

export const CONFIGURE_REVIEWER_PAYMENT_MODAL_ID =
  'configureReviewerPaymentModal';

export const reviewerPaymentSettingsUrl = (ircId: ID) =>
  `/irc/${ircId}/reviewer-payment-settings/`;

export default function ConfigureReviewerPayment() {
  const { id } = useParams();
  const url = reviewerPaymentSettingsUrl(id as ID);

  const form = useForm<TReviewerPaymentSettings>({
    mode: 'controlled',
    initialValues: {
      reviewer_payment_enabled: false,
      reviewer_payment_amount: null,
    },
    validate: zodResolver(reviewerPaymentSettingsSchema),
  });

  const settings = useFetch<'get', IResponse<IReviewerPaymentSettings>>(
    url,
    'get',
    { enabled: !!id, retry: false },
  );

  const saveMutation = useFetch<
    'patch',
    TReviewerPaymentSettings,
    IResponse<IReviewerPaymentSettings>
  >(url, 'patch', { withId: true });

  useEffect(() => {
    const data = settings?.data?.data;
    if (data) {
      form.setValues({
        reviewer_payment_enabled: !!data.reviewer_payment_enabled,
        reviewer_payment_amount:
          data.reviewer_payment_amount === null
            ? null
            : Number(data.reviewer_payment_amount),
      });
    }
  }, [settings?.data?.data]);

  // Turning payment off only stops new reviews from being payable
  const saved = settings?.data?.data;
  const unpaidCount = saved?.pending_payables_count ?? 0;
  const showUnpaidWarning =
    !!saved?.reviewer_payment_enabled &&
    !form.values.reviewer_payment_enabled &&
    unpaidCount > 0;

  function handleSubmit(values: TReviewerPaymentSettings) {
    saveMutation.mutate(
      {
        reviewer_payment_enabled: values.reviewer_payment_enabled,
        reviewer_payment_amount: values.reviewer_payment_amount,
      },
      {
        onSuccess: () => {
          queryClient.refetchQueries({ queryKey: [url] });
          notifications.show({
            color: 'green',
            title: 'Success!',
            message: 'Reviewer payment settings saved.',
          });
          modals.close(CONFIGURE_REVIEWER_PAYMENT_MODAL_ID);
        },
        onError: (error) => {
          toastError(
            ((error as unknown as AxiosError).response?.data ??
              error) as IResponseError,
          );
        },
      },
    );
  }

  return (
    <form
      onSubmit={form.onSubmit(handleSubmit)}
      data-testid="configure-reviewer-payment"
    >
      <Stack gap={rem(20)}>
        <Stack gap={rem(4)}>
          <Group justify="space-between" w="full">
            <Title fz="body_m" fw={500}>
              Configure Reviewer Payment
            </Title>
            <ActionIcon
              radius="xxl"
              variant="light"
              c="dimmed"
              size={24}
              aria-label="Close"
              onClick={() => modals.close(CONFIGURE_REVIEWER_PAYMENT_MODAL_ID)}
            >
              <IconX size={14} stroke={2} />
            </ActionIcon>
          </Group>
          <Text fz="caption_l" c="dimmed" fw={400}>
            Reviewers are paid once per review cycle after they submit their
            review: initial submission, each amendment, and each deviation, SAE,
            progress and final report.
          </Text>
        </Stack>

        {settings.isLoading ? (
          <Group justify="center" py="md">
            <Loader size="sm" />
          </Group>
        ) : (
          <>
            <FormElements
              id="reviewer_payment_enabled"
              type="switch"
              label="Pay reviewers for completed reviews"
              description="Account users of this IRC can then pay reviewers monthly."
              {...form.getInputProps('reviewer_payment_enabled', {
                type: 'checkbox',
              })}
            />
            {showUnpaidWarning && (
              <Alert
                color="orange"
                icon={<IconAlertTriangle size={18} />}
                data-testid="unpaid-reviews-warning"
              >
                <Text fz="caption_l">
                  <Text span fz="caption_l" fw={600}>
                    {unpaidCount} review{unpaidCount === 1 ? '' : 's'} worth NPR{' '}
                    {Number(
                      saved?.pending_payables_amount || 0,
                    ).toLocaleString()}
                  </Text>{' '}
                  {unpaidCount === 1 ? 'is' : 'are'} still unpaid. They will
                  remain payable by account users after reviewer payment is
                  turned off. New reviews will not be paid.
                </Text>
              </Alert>
            )}
            {form.values.reviewer_payment_enabled && (
              <FormElements
                id="reviewer_payment_amount"
                type="number"
                label="Amount per review (NPR)"
                min={0}
                withAsterisk
                {...form.getInputProps('reviewer_payment_amount')}
              />
            )}
          </>
        )}

        <Group justify="flex-end" gap={rem(8)} w="full">
          <Button
            variant="default"
            fw={500}
            fz="caption_l"
            type="button"
            size="sm"
            onClick={() => modals.close(CONFIGURE_REVIEWER_PAYMENT_MODAL_ID)}
          >
            Cancel
          </Button>
          <Button
            variant="filled"
            fw={500}
            fz="caption_l"
            type="submit"
            size="sm"
            loading={saveMutation.isPending}
          >
            Save
          </Button>
        </Group>
      </Stack>
    </form>
  );
}

export function openConfigureReviewerPaymentModal() {
  modals.open({
    modalId: CONFIGURE_REVIEWER_PAYMENT_MODAL_ID,
    withCloseButton: false,
    size: rem(520),
    centered: true,
    children: <ConfigureReviewerPayment />,
  });
}
