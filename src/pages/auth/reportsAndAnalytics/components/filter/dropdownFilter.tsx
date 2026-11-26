import { DropdownType } from '@/interface/dropdown.interface';
import FormElements from '@components/Form/Elements';
import useDropdownOptions from '@hooks/useDropdownOptions';
import { UseFormReturnType } from '@mantine/form';
import { allProtocolsFilters } from '@pages/auth/reportsAndAnalytics/data/reports';

export default function DropdownFilter({
  id,
  form,
  type,
  label,
  placeholder,
  isInline,
}: {
  id: string;
  form: UseFormReturnType<typeof allProtocolsFilters>;
  type: DropdownType;
  label?: string;
  placeholder?: string;
  isInline?: boolean;
}) {
  const [options, { isLoading }] = useDropdownOptions({
    type,
  });
  return (
    <FormElements
      type="select"
      label={label}
      placeholder={placeholder}
      data={options}
      size={isInline ? 'sm' : 'md'}
      loading={isLoading}
      {...form.getInputProps(id)}
    />
  );
}
