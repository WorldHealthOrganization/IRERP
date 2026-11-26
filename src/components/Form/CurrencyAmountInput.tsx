import currencyCodes from '@/data/currencyCodes.json' assert { type: 'json' };
import {
  NumberInput,
  NumberInputProps,
  Select,
  SelectProps,
  rem,
} from '@mantine/core';
import { useAppSettings } from '@pages/auth/settings/platformConfig/hooks/AppSetting';
import { IconCaretUpDownFilled } from '@tabler/icons-react';

const uniqueCurrencyCodes = Array.from(
  new Map(currencyCodes.map((c) => [c.currency_code, c])).values(),
);

export interface CurrencySelectProps extends Partial<SelectProps> {
  fallbackCurrency?: string;
}

export interface CurrencyAmountInputProps extends Omit<
  NumberInputProps,
  'leftSection'
> {
  currencyFieldProps?: CurrencySelectProps;
}

function CurrencySelect({
  fallbackCurrency,
  ...currencyFieldProps
}: CurrencySelectProps) {
  return (
    <Select
      data={
        currencyFieldProps?.data ||
        uniqueCurrencyCodes.map((c) => ({
          value: c?.currency_code,
          label: c?.currency_code,
        }))
      }
      searchable
      allowDeselect={false}
      placeholder={currencyFieldProps.placeholder ?? 'Select Currency'}
      rightSection={
        <IconCaretUpDownFilled size={16} className="text-gray-600" />
      }
      scrollAreaProps={{
        type: 'always',
        scrollbars: 'y',
        scrollbarSize: rem(16),
        ...currencyFieldProps.scrollAreaProps,
      }}
      comboboxProps={{
        shadow: 'md',
        ...currencyFieldProps.comboboxProps,
      }}
      styles={{
        input: {
          textAlign: 'center',
        },
        ...currencyFieldProps.styles,
      }}
      {...currencyFieldProps}
      value={currencyFieldProps?.value || String(fallbackCurrency)}
    />
  );
}

export default function CurrencyAmountInput({
  currencyFieldProps,
  ...props
}: CurrencyAmountInputProps) {
  const settings = useAppSettings('general');

  const fallbackCurrency = uniqueCurrencyCodes.find(
    (c) =>
      c.country_code.toLowerCase() ===
      (settings?.settings?.system_country as string)?.toLowerCase(),
  )?.currency_code;

  return (
    <NumberInput
      {...props}
      decimalScale={2}
      hideControls
      allowNegative={false}
      leftSection={
        <CurrencySelect
          fallbackCurrency={fallbackCurrency}
          {...currencyFieldProps}
        />
      }
      styles={(_, { error }) => ({
        root: {
          position: 'relative',
        },
        required: {
          color: 'red',
        },
        section: {
          width: rem(90),
          position: 'absolute',
          top: error ? rem(6) : rem(1),
        },
        input: {
          paddingLeft: rem(100),
        },
        label: {
          width: '100%',
        },
      })}
    />
  );
}
