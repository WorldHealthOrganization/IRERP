import {
  Box,
  Grid,
  NumberFormatter,
  NumberFormatterProps,
  Text,
  TextProps,
} from '@mantine/core';
import { useFieldHistoryContext } from '@pages/auth/protocolReview/contexts/fieldHistory';
import { useMemo } from 'react';
import ViewBase, { ViewBaseProps } from './components/ViewBase';

export interface CurrencyAmountViewProps extends TextProps {
  containerProps?: Omit<ViewBaseProps, 'label'>;
  label: React.ReactNode;
  value: number | string;
  oldValue?: number | string;
  currency?: string;
  oldCurrency?: string;
  numberFormatterProps?: Omit<NumberFormatterProps, 'value'>;
}

export default function CurrencyAmountView({
  value,
  oldValue,
  currency,
  oldCurrency,
  label,
  containerProps,
  numberFormatterProps,
  ...rest
}: CurrencyAmountViewProps) {
  const { showDiff } = useFieldHistoryContext();
  const isSameValue = useMemo(() => {
    if (!value || !oldValue) return false;
    return Number(value) === Number(oldValue) && currency === oldCurrency;
  }, [value, oldValue, currency, oldCurrency]);

  return (
    <ViewBase {...containerProps} label={label}>
      {showDiff ? (
        isSameValue ? (
          <Box bg="blue.0" p="sm">
            <Text fz="xs" fw={500} c="blue.9">
              Unchanged
            </Text>
            <Text fz="caption_l" c="dimmed" fw={400} {...rest}>
              <NumberFormatter
                prefix={`${currency || 'NPR'} `}
                value={value || 0}
                thousandSeparator=","
                decimalScale={2}
                {...numberFormatterProps}
              />
            </Text>
          </Box>
        ) : (
          <Grid>
            <Grid.Col span={6} bg="red.0" p="md">
              <Text fz="xs" fw={500} c="red.9" mb="xs">
                Old Value
              </Text>
              <Text fz="caption_l" c="dimmed" fw={400} {...rest}>
                <NumberFormatter
                  prefix={`${oldCurrency || ''} `}
                  value={oldValue || '-'}
                  thousandSeparator=","
                  decimalScale={2}
                  {...numberFormatterProps}
                />
              </Text>
            </Grid.Col>
            <Grid.Col span={6} bg="green.0" p="md">
              <Text fz="xs" fw={500} c="green.9" mb="xs">
                New Value
              </Text>
              <Text fz="caption_l" c="dimmed" fw={400} {...rest}>
                <NumberFormatter
                  prefix={`${currency || 'NPR'} `}
                  value={value || 0}
                  thousandSeparator=","
                  decimalScale={2}
                  {...numberFormatterProps}
                />
              </Text>
            </Grid.Col>
          </Grid>
        )
      ) : (
        <Text fz="caption_l" c="dimmed" fw={400} {...rest}>
          <NumberFormatter
            prefix={`${currency || 'NPR'} `}
            value={value || 0}
            thousandSeparator=","
            decimalScale={2}
            {...numberFormatterProps}
          />
        </Text>
      )}
    </ViewBase>
  );
}
