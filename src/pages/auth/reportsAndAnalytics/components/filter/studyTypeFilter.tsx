import { Radio, Stack, useMantineTheme } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import { allProtocolsFilters } from '@pages/auth/reportsAndAnalytics/data/reports';
import { REPORTFILTERS } from '../../reports.interface';

const options = [
  { value: 'observational', label: 'Observational' },
  { value: 'interventional', label: 'Interventional' },
];

export default function StudyTypeFilter({
  form,
}: {
  form: UseFormReturnType<typeof allProtocolsFilters>;
}) {
  const theme = useMantineTheme();
  return (
    <Radio.Group
      label="Study Type"
      {...form.getInputProps(REPORTFILTERS.STUDYTYPE)}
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
