import {
  ISponsorAndBudget,
  ProtocolReviewParams,
} from '@/interface/protocol.interface';
import { TPaymentForm } from '@/validations/protocol/payment.validation';
import FormElements from '@components/Form/Elements';
import Translation from '@components/Translation';
import useTranslation from '@hooks/useTranslation';
import { Grid, Stack } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { getUniqueCurrencyOptions } from '@pages/auth/protocols/forms/components/sponserAndBudgetComponents/utils/currency.utils';
import { getCurrencyBasedOnEstimatedBudget } from '@pages/auth/protocols/utils/payment.utils';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { useParams } from 'react-router-dom';

export default function PaymentFormFields({
  form,
}: {
  form: UseFormReturnType<TPaymentForm>;
}) {
  const { id } = useParams<ProtocolReviewParams>();
  const { t } = useTranslation();
  const { protocol: protocolData } = useProtocolReviewUtils({
    protocolId: id,
  });
  const currencyOptions = getUniqueCurrencyOptions();
  const _currency = getCurrencyBasedOnEstimatedBudget(
    protocolData?.sponsorship_budget as ISponsorAndBudget,
  );
  const paymentMethodOptions = __PAYMENT_METHODS__.map((method) => ({
    value: method,
    label: normalizeSnakeCase(method),
  }));

  return (
    <Stack>
      <Grid>
        <Grid.Col span={6}>
          <FormElements
            id="payment_method"
            type="select"
            label={
              <Translation tkey="protocols.steps.payment.inputs.paymentMethod.label" />
            }
            placeholder={t(
              'protocols.steps.payment.inputs.paymentMethod.placeholder',
            )}
            allowDeselect={false}
            data={paymentMethodOptions}
            key={form.key('payment_method')}
            {...form.getInputProps('payment_method')}
          />
        </Grid.Col>
        <Grid.Col span={6}>
          <FormElements
            type="currency-amount"
            label={t('protocols.steps.payment.inputs.paidAmount.label')}
            placeholder={t(
              'protocols.steps.payment.inputs.paidAmount.placeholder',
            )}
            {...form.getInputProps('transaction_amount')}
            // @ts-expect-error fix later
            currencyFieldProps={{
              disabled: _currency === 'NPR',
              value: _currency,
              data: currencyOptions || [],
              ...form.getInputProps('currency'),
            }}
          />
        </Grid.Col>

        <Grid.Col span={6}>
          <FormElements
            id="transaction_date"
            type="date-picker"
            maxDate={new Date()}
            label={
              <Translation tkey="protocols.steps.payment.inputs.transactionDate.label" />
            }
            placeholder={t(
              'protocols.steps.payment.inputs.transactionDate.placeholder',
            )}
            displayPlaceholderForcefully
            key={form.key('transaction_date')}
            {...form.getInputProps('transaction_date')}
          />
        </Grid.Col>
        <Grid.Col span={6}>
          <FormElements
            id="deposited_by"
            type="text"
            label={
              <Translation tkey="protocols.steps.payment.inputs.depositedBy.label" />
            }
            placeholder={t(
              'protocols.steps.payment.inputs.depositedBy.placeholder',
            )}
            key={form.key('deposited_by')}
            {...form.getInputProps('deposited_by')}
          />
        </Grid.Col>
      </Grid>

      <FormElements
        id="payment_proof"
        type="browse-file"
        accept={[
          ...___ACCEPTED_IMAGE_EXTENSIONS__,
          ...___ACCEPTED_PDF_FILE_EXTENSIONS__,
          ...___ACCEPTED_WORD_FILE_EXTENSIONS__,
        ].join(',')}
        maxSize={5 * 1024 * 1024}
        label={
          <Translation tkey="protocols.steps.payment.inputs.paymentProof.label" />
        }
        description={
          <Translation tkey="protocols.steps.payment.inputs.paymentProof.desc" />
        }
        uploadPlaceholder={t(
          'protocols.steps.payment.inputs.paymentProof.uploadPlaceholder',
        )}
        {...form.getInputProps('payment_proof')}
      />

      <FormElements
        id="remarks"
        type="textarea"
        maxRows={6}
        label={
          <Translation tkey="protocols.steps.payment.inputs.paymentRemarks.label" />
        }
        placeholder={t(
          'protocols.steps.payment.inputs.paymentRemarks.placeholder',
        )}
        key={form.key('remarks')}
        {...form.getInputProps('remarks')}
      />
    </Stack>
  );
}
