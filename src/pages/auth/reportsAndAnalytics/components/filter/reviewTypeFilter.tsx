import { PROTOCOL_REVIEW_TYPES } from '@/constants/protocols';
import { Radio, Stack, useMantineTheme } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import { allProtocolsFilters } from '@pages/auth/reportsAndAnalytics/data/reports';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { REPORTFILTERS } from '../../reports.interface';

export default function ReviewTypeFilter({
  form,
}: {
  form: UseFormReturnType<typeof allProtocolsFilters>;
}) {
  const options = Object.values(PROTOCOL_REVIEW_TYPES).map((value) => ({
    value,
    label: normalizeSnakeCase(value),
  }));

  const theme = useMantineTheme();
  return (
    <Radio.Group
      label="Review Type"
      {...form.getInputProps(REPORTFILTERS.REVIEWTYPE)}
    >
      <Stack gap="xs" mt="xs">
        {options.map((option) => (
          <Radio
            key={option.value}
            value={option.value}
            label={option.label}
            size="sm"
            styles={{
              radio: {
                borderRadius: theme.radius.md,
              },
            }}
          />
        ))}
      </Stack>
    </Radio.Group>
  );
}
