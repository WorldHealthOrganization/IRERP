import { DateInput, DateInputProps } from '@mantine/dates';
import { IconCalendar } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { useMemo, useState } from 'react';

export type DateInputPropsExtended = DateInputProps & {
  value?: string | null;
  onChange?: (date: string | null) => void;
  displayPlaceholderForcefully?: boolean;
};

export default function DateInputComponent(
  props: Omit<DateInputProps, 'value' | 'onChange'> & {
    value?: string | null;
    onChange?: (date: string | null) => void;
    displayPlaceholderForcefully?: boolean;
  },
) {
  const { displayPlaceholderForcefully = false, ...rest } = props;
  const [error, setError] = useState<typeof props.error>(props?.error || null);
  const value = useMemo(() => {
    if (typeof props?.value === 'string' && dayjs(props.value).isValid()) {
      return dayjs(props.value).toDate();
    }
    return null;
  }, [props?.value]);

  const updatedDefaultValue = useMemo(() => {
    if (displayPlaceholderForcefully) return null;

    return (
      props?.defaultValue ||
      (props?.clearable ? null : props?.minDate || new Date())
    );
  }, [
    displayPlaceholderForcefully,
    props?.defaultValue,
    props?.clearable,
    props?.minDate,
  ]);

  return (
    <DateInput
      rightSection={<IconCalendar />}
      rightSectionPointerEvents="none"
      pointer
      hideOutsideDates
      onClickCapture={() => setError(null)}
      {...(rest as DateInputProps)}
      value={value}
      defaultValue={updatedDefaultValue}
      onBlur={() => {
        if (
          props?.minDate &&
          value &&
          dayjs(value).isBefore(dayjs(props?.minDate).subtract(1, 'day'))
        ) {
          setError(
            `Must be after ${dayjs(props?.minDate).format('MMM, DD YYYY')}`,
          );
          return;
        }
        if (
          props?.maxDate &&
          value &&
          dayjs(value).isAfter(dayjs(props?.maxDate))
        ) {
          setError(
            `Must be before ${dayjs(props?.maxDate).format('MMM, DD YYYY')}`,
          );
          return;
        }
        setError(null);
      }}
      onChange={(d) => {
        setError(null);
        if (props?.onChange) {
          const nepaliISO = dayjs(new Date(d as unknown as string))
            .format('YYYY-MM-DDTHH:mm:ssZ')
            .toString();
          props.onChange(nepaliISO);
        }
      }}
      fixOnBlur={false}
      error={props?.error || error}
      key={props.id}
    />
  );
}
