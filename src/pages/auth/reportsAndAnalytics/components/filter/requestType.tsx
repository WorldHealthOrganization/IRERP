import { SUBMISSION_TYPE_OPTIONS } from '@/constants/protocols';
import { Radio, Stack, useMantineTheme } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import { allProtocolsFilters } from '@pages/auth/reportsAndAnalytics/data/reports';
import { REPORTFILTERS } from '../../reports.interface';

export default function RequestTypeFilter({
  form,
}: {
  form: UseFormReturnType<typeof allProtocolsFilters>;
}) {
  const theme = useMantineTheme();
  return (
    <Radio.Group
      label="Request Type"
      {...form.getInputProps(REPORTFILTERS.REQUESTTYPE)}
    >
      <Stack gap="xs" mt="xs">
        {SUBMISSION_TYPE_OPTIONS.map((option) => (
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
