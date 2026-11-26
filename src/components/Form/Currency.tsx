import currencyCodes from '@/data/currencyCodes.json' assert { type: 'json' };
import {
  Group,
  NumberInput,
  NumberInputProps,
  Select,
  Text,
  rem,
} from '@mantine/core';
import { useAppSettings } from '@pages/auth/settings/platformConfig/hooks/AppSetting';
import { useEffect, useState } from 'react';

export type CurrencyInputProps = NumberInputProps;

type CurrencyType = {
  country: string;
  currency_code: string;
  country_code: string;
};

const uniqueCurrencyCodes = Array.from(
  new Map(currencyCodes.map((c) => [c.currency_code, c])).values(),
);

export default function CurrencyInput({
  value: _value,
  onChange,
  ...props
}: CurrencyInputProps) {
  const settings = useAppSettings('general');
  const defaultCurrency = uniqueCurrencyCodes.find(
    (c) =>
      c.country_code.toLowerCase() ===
      (settings?.settings?.system_country as string)?.toLowerCase(),
  ) as CurrencyType;

  const [currency, setCurrency] = useState<CurrencyType | null>(
    defaultCurrency,
  );

  useEffect(() => {
    if (_value) {
      const foundCurrency = uniqueCurrencyCodes.find(
        (c) => c.currency_code === (_value as string).split('_')[0],
      );
      if (foundCurrency) setCurrency(foundCurrency);
    } else {
      setCurrency(
        uniqueCurrencyCodes.find(
          (c) =>
            c.country_code.toLowerCase() ===
            (settings?.settings?.system_country as string)?.toLowerCase(),
        ) as CurrencyType,
      );
    }
  }, [_value, settings?.settings?.system_country]);

  return (
    <NumberInput
      {...props}
      allowNegative={false}
      decimalScale={2}
      hideControls
      test-id="currency"
      styles={{
        section: { width: rem(90) },
        input: { paddingLeft: rem(100) },
        label: {
          width: '100%',
        },
      }}
      leftSection={
        <Select
          variant="unstyled"
          scrollAreaProps={{
            scrollbars: 'y',
            type: 'always',
            scrollbarSize: rem(16),
          }}
          searchable
          data={uniqueCurrencyCodes.map((c) => ({
            value: JSON.stringify(c),
            label: c.currency_code,
          }))}
          value={JSON.stringify(currency)}
          onChange={(value) => {
            if (!value) return;
            const newCurrency = JSON.parse(value) as CurrencyType;
            setCurrency(newCurrency);
            onChange?.(
              `${newCurrency.currency_code}_${(_value as string)?.split('_')[1] || ''}`,
            );
          }}
          disabled={props?.disabled}
          styles={{
            input: {
              width: rem(90),
              borderRight: '1px solid #E0E0E0',
              paddingRight: 0,
              paddingLeft: rem(32),
              borderTopRightRadius: 0,
              borderBottomRightRadius: 0,
            },
            options: { width: rem(90) },
            option: {
              fontSize: rem(12),
              paddingLeft: rem(8),
              paddingRight: rem(8),
            },
          }}
          renderOption={({ option }) => (
            <Group>
              <Text size="xs">{option.label}</Text>
            </Group>
          )}
        />
      }
      value={typeof _value === 'string' ? _value?.split('_')[1] : ''}
      onChange={(v) => onChange?.(`${currency?.currency_code || ''}_${v}`)}
    />
  );
}
