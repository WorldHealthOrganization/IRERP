import dialCodes from '@/data/dialCodes.json' assert { type: 'json' };
import {
  Group,
  NumberInput,
  NumberInputProps,
  rem,
  Select,
  Text,
} from '@mantine/core';
import { useAppSettings } from '@pages/auth/settings/platformConfig/hooks/AppSetting';
import { useEffect, useState } from 'react';

interface countryProps {
  country?: string;
}

export interface PhoneNumberInputProps extends NumberInputProps, countryProps {}

export default function PhoneNumberInput({
  value: _value,
  onChange,
  country,
  ...props
}: PhoneNumberInputProps) {
  const settings = useAppSettings('general');
  const [value, setValue] = useState<{
    name: string;
    dial_code: string;
    flag: string;
    code: string;
  }>(
    dialCodes.find(
      (dialCode) =>
        dialCode.code.toLowerCase() ===
        (settings?.settings?.system_country as string)?.toLowerCase(),
    ) as {
      name: string;
      dial_code: string;
      flag: string;
      code: string;
    },
  );

  useEffect(() => {
    if (country) {
      setValue(
        dialCodes.find((dialCode) => dialCode.name === country) as {
          name: string;
          dial_code: string;
          flag: string;
          code: string;
        },
      );
    }
  }, [country, settings?.settings?.system_country]);

  useEffect(() => {
    if (_value) {
      setValue(
        dialCodes.find(
          (dialCode) => dialCode.dial_code === (_value as string).split('-')[0],
        ) as {
          name: string;
          dial_code: string;
          flag: string;
          code: string;
        },
      );
    } else {
      setValue(
        dialCodes.find(
          (dialCode) =>
            dialCode.code.toLowerCase() ===
            (settings?.settings?.system_country as string)?.toLowerCase(),
        ) as {
          name: string;
          dial_code: string;
          flag: string;
          code: string;
        },
      );
    }
  }, [_value, settings?.settings?.system_country]);

  return (
    <NumberInput
      {...props}
      allowNegative={false}
      decimalScale={0}
      trimLeadingZeroesOnBlur={false}
      hideControls
      styles={{
        section: {
          width: rem(90),
        },
        input: {
          paddingLeft: rem(100),
        },
      }}
      leftSection={
        <Select
          variant="unstyled"
          // commented this to enable search
          // onKeyDown={(e) => e.preventDefault()}
          scrollAreaProps={{
            scrollbars: 'y',
            type: 'always',
            scrollbarSize: rem(16),
          }}
          styles={{
            input: {
              width: rem(90),
              borderRight: '1px solid #E0E0E0',
              paddingRight: 0,
              paddingLeft: rem(32),
              borderTopRightRadius: 0,
              borderBottomRightRadius: 0,
            },
            options: {
              width: rem(90),
            },
            option: {
              fontSize: rem(12),
              paddingLeft: rem(8),
              paddingRight: rem(8),
            },
          }}
          disabled={props?.disabled}
          leftSection={value?.flag}
          searchable
          rightSection={' '}
          data={dialCodes.map((dialCode) => ({
            value: JSON.stringify(dialCode),
            label: dialCode?.dial_code,
            icon: dialCode?.flag,
          }))}
          renderOption={({ option }) => (
            <Group>
              {/* @ts-expect-error icon is there already */}
              <Text size="caption_s">{option?.icon as string}</Text>
              <Text size="caption_s">{option.label}</Text>
            </Group>
          )}
          value={JSON.stringify(value)}
          onChange={(value) => {
            setValue(JSON.parse(value as string));
            onChange?.(
              JSON.parse(value as string).dial_code +
                '-' +
                (_value as string).split('-')[1],
            );
          }}
        />
      }
      value={(_value as string)?.split('-')[1]}
      onChange={(v) => onChange?.(value.dial_code + '-' + v)}
    />
  );
}
