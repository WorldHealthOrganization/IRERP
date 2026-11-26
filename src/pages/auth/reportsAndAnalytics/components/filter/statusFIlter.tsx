import { PROTOCOL_STATUS } from '@/constants/protocols';
import { Radio, Stack, useMantineTheme } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import { allProtocolsFilters } from '@pages/auth/reportsAndAnalytics/data/reports';
import { REPORTFILTERS } from '@pages/auth/reportsAndAnalytics/reports.interface';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';

export default function StatusFilter({
  form,
  isInline,
}: {
  form: UseFormReturnType<typeof allProtocolsFilters>;
  isInline?: boolean;
}) {
  const theme = useMantineTheme();
  const options = Object.values(PROTOCOL_STATUS)
    .filter(
      (value) =>
        ![
          PROTOCOL_STATUS.DRAFT,
          PROTOCOL_STATUS.PENDING_APPROVAL,
          PROTOCOL_STATUS.REVIEW_COMPLETED,
          PROTOCOL_STATUS.IN_ACTIVE,
        ].includes(value),
    )
    .map((value) => ({
      value,
      label: normalizeSnakeCase(value),
    }));

  return (
    <Radio.Group label="Status" {...form.getInputProps(REPORTFILTERS.STATUS)}>
      <Stack gap="xs" mt="xs">
        {options.map((option) => (
          <Radio
            key={option.value}
            value={option.value}
            label={option.label}
            size={isInline ? 'sm' : 'md'}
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
