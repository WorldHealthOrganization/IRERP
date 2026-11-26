import { DatePickerInput, DatePickerInputProps } from '@mantine/dates';
import { IconCalendar } from '@tabler/icons-react';

interface AppointmentDatePickerInputProps {
  date: string;
  isRange: boolean;
  value: Date | [Date | null, Date | null] | null;
  onChange: (value: [Date | null, Date | null]) => void;
  disabled?: boolean;
  id?: string;
}

const AppointmentDatePickerInput = ({
  date,
  isRange,
  value,
  onChange,
  disabled = false,
  id = 'appointment-date',
}: AppointmentDatePickerInputProps) => {
  const yearsSpan = Number(date) || 1;

  const today = new Date();

  const maxDate = new Date(today);
  maxDate.setDate(today.getDate() + 1);

  const minDate = new Date(maxDate);
  minDate.setFullYear(maxDate.getFullYear() - yearsSpan);

  const commonProps: Partial<DatePickerInputProps> = {
    disabled,
    id,
    size: 'sm',
    rightSection: null,
    placeholder: isRange ? 'Appointment Date' : 'Start Date',
    leftSection: <IconCalendar size={18} />,
    fz: 'xs',
    classNames: {
      input: 'text-ellipsis overflow-hidden line-clamp-1',
    },
    valueFormat: 'DD MMM, YYYY',
  };

  return (
    <DatePickerInput
      {...commonProps}
      type={isRange ? 'range' : undefined}
      allowSingleDateInRange={isRange || undefined}
      value={value}
      minDate={isRange ? undefined : minDate}
      // @ts-expect-error - type mismatch between single and range
      onChange={onChange}
    />
  );
};

export default AppointmentDatePickerInput;
