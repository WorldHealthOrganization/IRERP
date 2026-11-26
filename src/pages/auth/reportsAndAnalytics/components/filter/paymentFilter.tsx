import { PAYMENT_STATUS_OPTIONS } from '@/constants/protocols';
import FormElements from '@components/Form/Elements';
import { UseFormReturnType } from '@mantine/form';
import { allProtocolsFilters } from '@pages/auth/reportsAndAnalytics/data/reports';
import { REPORTFILTERS } from '../../reports.interface';

export default function PaymentFilter({
  form,
}: {
  form: UseFormReturnType<typeof allProtocolsFilters>;
}) {
  return (
    <FormElements
      type="select"
      label="Payment Status"
      data={PAYMENT_STATUS_OPTIONS}
      placeholder="Select Payment Status"
      {...form.getInputProps(REPORTFILTERS.PAYMENTSTATUS)}
    />
  );
}
